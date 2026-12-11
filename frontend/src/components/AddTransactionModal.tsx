// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

import { useState } from "react";
import {
  Alert,
  Button,
  Modal,
  NumberInput,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useAddTransactionMutation } from "../services/api";
import { notifications } from "@mantine/notifications";
import { LuCircleCheckBig } from "react-icons/lu";
import { formatSignedAmount } from "../utils/formatTransaction";

type TransactionType = "Expense" | "Income";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

type AddTransactionModalProps = {
  opened: boolean;
  onClose: () => void;
};

function AddTransactionModal({ opened, onClose }: AddTransactionModalProps) {
  return (
    <Modal opened={opened} onClose={onClose} title="Add transaction" centered>
      <AddTransactionForm onSuccess={onClose} />
    </Modal>
  );
}

function AddTransactionForm({ onSuccess }: { onSuccess: () => void }) {
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(getLocalDate());
  const [amount, setAmount] = useState<number | string>("");
  const [type, setType] = useState<TransactionType>("Expense");

  const [addTransaction, { error, isLoading }] = useAddTransactionMutation();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (
      !description.trim() ||
      !date ||
      amount === "" ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      return;
    }

    const signedAmount =
      Math.abs(numericAmount) * (type === "Expense" ? -1 : 1);

    const payload = {
      description: description.trim(),
      date,
      amount: signedAmount,
    };

    try {
      await addTransaction(payload).unwrap();

      notifications.show({
        title: "Transaction added",
        message: `${payload.description} · ${formatSignedAmount(payload.amount)}`,
        color: "green",
        icon: <LuCircleCheckBig size={18} />,
      });

      onSuccess();
    } catch (err) {
      console.error("Failed to add transaction:", err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <TextInput
          label="Description"
          placeholder="e.g. Groceries, Salary"
          value={description}
          onChange={(e) => setDescription(e.currentTarget.value)}
          required
          data-autofocus
        />

        <TextInput
          type="date"
          label="Date"
          value={date}
          onChange={(e) => setDate(e.currentTarget.value)}
          required
        />

        <Stack gap={5}>
          <Text size="sm" fw={500}>
            Transaction type
          </Text>

          <SegmentedControl
            fullWidth
            value={type}
            onChange={(value) => setType(value as TransactionType)}
            data={[
              { label: "Expense", value: "Expense" },
              { label: "Income", value: "Income" },
            ]}
          />
        </Stack>

        <NumberInput
          label="Amount"
          placeholder="Enter amount"
          value={amount}
          onChange={setAmount}
          min={0}
          decimalScale={2}
          fixedDecimalScale={false}
          allowNegative={false}
          prefix="$"
          required
        />

        <Text size="sm" c={type === "Expense" ? "red.9" : "teal.9"}>
          {type === "Expense"
            ? "This will be recorded as an expense (negative amount)."
            : "This will be recorded as income (positive amount)."}
        </Text>

        {error && (
          <Alert color="red" title="Error">
            Failed to add transaction. Please try again.
          </Alert>
        )}

        <Button type="submit" loading={isLoading}>
          Add transaction
        </Button>
      </Stack>
    </form>
  );
}

export default AddTransactionModal;
