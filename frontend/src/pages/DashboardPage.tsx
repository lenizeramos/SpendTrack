import { Container, Stack, AppShell, Title } from "@mantine/core";
import { FileUpload } from "../components/FileUpload";
import TransactionsTable from "../components/transactions/TransactionsTable";
import AddTransaction from "../components/AddTransaction";
import FinancialSummary from "../components/summary/FinancialSummary";

function DashboardPage() {
  return (
    <AppShell header={{ height: 64 }}>
      <Container size="sm" py="xl">
        <Stack gap="lg">
          <Title order={1} size="h3">
            SpendTrack
          </Title>
          <AddTransaction />
          <FileUpload
            onUploadSuccess={() => {
              console.log("CSV uploaded successfully");
            }}
          />
          <FinancialSummary />
          <TransactionsTable />
        </Stack>
      </Container>
    </AppShell>
  );
}

export default DashboardPage;
