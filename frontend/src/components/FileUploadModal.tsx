// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

import { useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  FileInput,
  Stack,
  Text,
  Modal,
  Group,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { LuCircleAlert, LuCircleCheckBig, LuUpload } from "react-icons/lu";
import { useUploadTransactionsMutation } from "../services/api";
import type {
  DuplicateTransaction,
  ImportTransactionsResult,
} from "../types/transaction";
import { formatDate, formatSignedAmount } from "../utils/formatTransaction";

type FileUploadModalProps = {
  opened: boolean;
  onClose: () => void;
};

export const FileUploadModal = ({ opened, onClose }: FileUploadModalProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateTransaction[] | null>(
    null,
  );
  const [selectedIndexes, setSelectedIndexes] = useState<number[]>([]);
  const [uploadError, setUploadError] = useState("");
  const [totalCount, setTotalCount] = useState(0);

  const [uploadTransactions, { isLoading }] = useUploadTransactionsMutation();

  const isReviewing = duplicates !== null;

  const reset = () => {
    setFile(null);
    setDuplicates(null);
    setSelectedIndexes([]);
    setUploadError("");
    setTotalCount(0);
  };

  const close = () => {
    if (isLoading) return;
    reset();
    onClose();
  };

  const showReview = (result: ImportTransactionsResult) => {
    setTotalCount(result.totalCount);
    setDuplicates(result.duplicates ?? []);
    setSelectedIndexes([]);
  };

  const finishImport = (result: ImportTransactionsResult) => {
    const imported = result.importedCount;
    const skipped = result.skippedCount;

    const message =
      `${imported} transaction${imported === 1 ? "" : "s"} imported successfully.` +
      (skipped > 0
        ? ` ${skipped} transaction${skipped === 1 ? "" : "s"} skipped.`
        : "");

    notifications.show({
      title: "Import completed",
      message,
      color: "green",
      icon: <LuCircleCheckBig size={18} />,
    });

    reset();
    onClose();
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploadError("");

    try {
      const result = await uploadTransactions({ file }).unwrap();

      if (result.requiresConfirmation) {
        showReview(result);
        return;
      }

      finishImport(result);
    } catch (error) {
      const response = error as {
        status?: number;
        data?: ImportTransactionsResult;
      };

      if (response.status === 409 && response.data?.requiresConfirmation) {
        showReview(response.data);
        return;
      }

      console.error("Upload failed", error);

      setUploadError(
        "Upload failed. Please check your CSV file and try again.",
      );
    }
  };

  const handleConfirm = async () => {
    if (!file || !duplicates) return;

    setUploadError("");

    try {
      const excludedIndexes = duplicates
        .filter((item) => !selectedIndexes.includes(item.index))
        .map((item) => item.index);

      const result = await uploadTransactions({
        file,
        confirmImport: true,
        excludedIndexes,
      }).unwrap();

      finishImport(result);
    } catch (error) {
      console.error("Import failed", error);

      notifications.show({
        title: "Import failed",
        message: "Could not import the selected transactions.",
        color: "red",
        icon: <LuCircleAlert size={18} />,
      });
    }
  };

  const toggleIndex = (index: number, checked: boolean) => {
    setSelectedIndexes((current) =>
      checked
        ? current.includes(index)
          ? current
          : [...current, index]
        : current.filter((item) => item !== index),
    );
  };

  return (
    <Modal
      opened={opened}
      onClose={close}
      title={isReviewing ? "Review before importing" : "Import CSV"}
      size={isReviewing ? "lg" : "md"}
      centered
      closeOnClickOutside={!isLoading}
      closeOnEscape={!isLoading}
    >
      {!isReviewing && (
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Choose a CSV file exported from TD or PC Financial.
          </Text>

          <FileInput
            label="Transaction CSV"
            placeholder="Choose a CSV file"
            accept=".csv"
            value={file}
            onChange={setFile}
            clearable
            disabled={isLoading}
            data-autofocus
          />

          {uploadError && (
            <Alert
              color="red"
              variant="light"
              icon={<LuCircleAlert size={18} />}
            >
              {uploadError}
            </Alert>
          )}

          <Button
            leftSection={<LuUpload size={16} />}
            onClick={handleUpload}
            disabled={!file || isLoading}
            loading={isLoading}
          >
            Import CSV
          </Button>
        </Stack>
      )}

      {isReviewing && (
        <Stack gap="md">
          <Text size="sm">
            Your CSV file contains <strong>{totalCount} transactions</strong>.
            We found <strong>{duplicates.length}</strong> that already exist in
            your database.
          </Text>

          <Alert
            color="blue"
            variant="light"
            title="Your file has not been imported yet"
          >
            <Stack gap={4}>
              <Text size="sm">
                The transactions listed below are the ones that already exist in
                your database. Select any transaction you want to import again.
                Unselected transactions will be skipped.
              </Text>
              <Text size="sm" mt="sm" fw={500}>
                When you're ready, click "Import transactions" to upload the
                file and save your changes.{" "}
                <strong>
                  You must click this button to complete the import, even if you
                  don't select any transactions.
                </strong>
              </Text>
            </Stack>
          </Alert>

          <Text size="sm" fw={600}>
            Transactions already in your database
          </Text>

          <Stack gap="sm">
            {duplicates.map(({ index, transaction, reason }) => (
              <Alert
                key={index}
                color="yellow"
                variant="light"
                icon={<LuCircleAlert size={18} />}
              >
                <Checkbox
                  checked={selectedIndexes.includes(index)}
                  onChange={(event) =>
                    toggleIndex(index, event.currentTarget.checked)
                  }
                  label={
                    <Stack gap={2}>
                      <Text size="sm" fw={500}>
                        {transaction.description}
                      </Text>

                      <Text size="xs" c="dimmed">
                        Date: {formatDate(transaction.date)}
                      </Text>

                      <Text size="xs" c="dimmed">
                        Amount: {formatSignedAmount(transaction.amount)}
                      </Text>

                      <Text size="xs" c="dimmed">
                        {reason}
                      </Text>
                    </Stack>
                  }
                />
              </Alert>
            ))}
          </Stack>

          <Text size="sm" c="dimmed">
            {selectedIndexes.length} existing transaction(s) selected for
            import. {duplicates.length - selectedIndexes.length} will be
            skipped.
          </Text>

          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={() => setDuplicates(null)}
              disabled={isLoading}
            >
              Back
            </Button>

            <Button onClick={handleConfirm} loading={isLoading}>
              Import transactions
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
};
