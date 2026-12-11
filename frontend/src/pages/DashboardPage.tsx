// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

import {
  Container,
  Stack,
  AppShell,
  Title,
  Button,
  ActionIcon,
  Group,
} from "@mantine/core";
import { FileUploadModal } from "../components/FileUploadModal";
import TransactionsTable from "../components/transactions/TransactionsTable";
import AddTransactionModal from "../components/AddTransactionModal";
import FinancialSummary from "../components/summary/FinancialSummary";
import { useDisclosure } from "@mantine/hooks";
import { LuPlus, LuUpload } from "react-icons/lu";

function DashboardPage() {
  const [addOpened, addModal] = useDisclosure(false);
  const [importOpened, importModal] = useDisclosure(false);

  return (
    <AppShell header={{ height: 64 }}>
      <AppShell.Header>
        <Container size="lg" h="100%">
          <Group h="100%" justify="space-between" wrap="nowrap">
            <Title order={1} size="h3">
              SpendTrack
            </Title>
            <Group gap="sm" wrap="nowrap">
              <Button
                leftSection={<LuPlus size={16} />}
                onClick={addModal.open}
                visibleFrom="sm"
              >
                Add transaction
              </Button>
              <Button
                variant="light"
                leftSection={<LuUpload size={16} />}
                onClick={importModal.open}
                visibleFrom="sm"
              >
                Import CSV
              </Button>

              <ActionIcon
                size="lg"
                onClick={addModal.open}
                hiddenFrom="sm"
                aria-label="Add transaction"
              >
                <LuPlus size={18} />
              </ActionIcon>
              <ActionIcon
                size="lg"
                variant="light"
                onClick={importModal.open}
                hiddenFrom="sm"
                aria-label="Import CSV"
              >
                <LuUpload size={18} />
              </ActionIcon>
            </Group>
          </Group>
        </Container>
      </AppShell.Header>

      <AppShell.Main>
        <Container size="lg" py="lg">
          <Stack gap="lg">
            <FinancialSummary />
            <TransactionsTable />
          </Stack>
        </Container>
      </AppShell.Main>

      <AddTransactionModal opened={addOpened} onClose={addModal.close} />
      <FileUploadModal opened={importOpened} onClose={importModal.close} />
    </AppShell>
  );
}

export default DashboardPage;
