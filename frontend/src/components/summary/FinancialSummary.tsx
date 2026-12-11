// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

import { useState } from "react";
import {
  ActionIcon,
  Alert,
  Group,
  Paper,
  Progress,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { LuChevronLeft, LuChevronRight, LuCircleAlert } from "react-icons/lu";
import { useGetDashboardSummaryQuery } from "../../services/api";
import {
  currencyFormatter,
  formatDate,
  formatMonth,
  formatSignedAmount,
} from "../../utils/formatTransaction";
import type { DashboardSummaryParams } from "../../types/dashboard";

function getCurrentPeriod(): DashboardSummaryParams {
  const today = new Date();
  return { year: today.getFullYear(), month: today.getMonth() + 1 };
}

function shiftMonth(
  period: DashboardSummaryParams,
  delta: number,
): DashboardSummaryParams {
  const date = new Date(period.year, period.month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <Paper withBorder p="md" radius="md">
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text size="xl" fw={700} c={color}>
        {value}
      </Text>
    </Paper>
  );
}

function FinancialSummary() {
  const [period, setPeriod] = useState(getCurrentPeriod);

  const {
    currentData: summary,
    isFetching,
    isError,
  } = useGetDashboardSummaryQuery(period);

  const today = getCurrentPeriod();
  const isCurrentMonth =
    period.year === today.year && period.month === today.month;

  const maxMonthlyExpenses = Math.max(
    0,
    ...(summary?.monthlyTrend.map((m) => m.expenses) ?? []),
  );

  return (
    <Paper withBorder p="lg" radius="md">
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={2}>Summary</Title>

          <Group gap="xs">
            <ActionIcon
              variant="default"
              aria-label="Previous month"
              onClick={() => setPeriod((current) => shiftMonth(current, -1))}
            >
              <LuChevronLeft size={16} />
            </ActionIcon>

            <Text fw={500} w={140} ta="center">
              {formatMonth(period.year, period.month)}
            </Text>

            <ActionIcon
              variant="default"
              aria-label="Next month"
              disabled={isCurrentMonth}
              onClick={() => setPeriod((current) => shiftMonth(current, 1))}
            >
              <LuChevronRight size={16} />
            </ActionIcon>
          </Group>
        </Group>

        {isError && (
          <Alert color="red" variant="light" icon={<LuCircleAlert size={18} />}>
            Failed to load the summary.
          </Alert>
        )}

        {!summary && isFetching && <Skeleton height={240} radius="md" />}

        {summary && (
          <>
            <SimpleGrid cols={{ base: 1, xs: 2, sm: 4 }}>
              <StatCard
                label="Income"
                value={currencyFormatter.format(summary.income)}
                color="teal"
              />
              <StatCard
                label="Expenses"
                value={currencyFormatter.format(summary.expenses)}
                color="red"
              />
              <StatCard
                label="Net"
                value={formatSignedAmount(summary.net)}
                color={summary.net < 0 ? "red" : "teal"}
              />
              <StatCard
                label="Transactions"
                value={String(summary.transactionCount)}
              />
            </SimpleGrid>

            <Stack gap="xs">
              <Text fw={600}>Largest expenses</Text>

              {summary.largestExpenses.length === 0 ? (
                <Text size="sm" c="dimmed">
                  No expenses this month.
                </Text>
              ) : (
                <Table>
                  <Table.Tbody>
                    {summary.largestExpenses.map((expense) => (
                      <Table.Tr key={expense.id}>
                        <Table.Td style={{ whiteSpace: "nowrap" }}>
                          {formatDate(expense.date)}
                        </Table.Td>
                        <Table.Td>{expense.description}</Table.Td>
                        <Table.Td
                          ta="right"
                          c="red"
                          fw={600}
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {formatSignedAmount(expense.amount)}
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              )}
            </Stack>

            <Stack gap="xs">
              <Text fw={600}>Last 6 months</Text>

              <Table.ScrollContainer minWidth={480}>
                <Table>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Month</Table.Th>
                      <Table.Th ta="right">Income</Table.Th>
                      <Table.Th ta="right">Expenses</Table.Th>
                      <Table.Th ta="right">Net</Table.Th>
                      <Table.Th w="25%">Spending</Table.Th>
                    </Table.Tr>
                  </Table.Thead>

                  <Table.Tbody>
                    {summary.monthlyTrend.map((month) => {
                      const isSelected =
                        month.year === summary.year &&
                        month.month === summary.month;

                      return (
                        <Table.Tr key={`${month.year}-${month.month}`}>
                          <Table.Td fw={isSelected ? 700 : 400}>
                            {formatMonth(month.year, month.month, "short")}
                          </Table.Td>
                          <Table.Td ta="right">
                            {currencyFormatter.format(month.income)}
                          </Table.Td>
                          <Table.Td ta="right">
                            {currencyFormatter.format(month.expenses)}
                          </Table.Td>
                          <Table.Td
                            ta="right"
                            c={month.net < 0 ? "red" : "teal"}
                          >
                            {formatSignedAmount(month.net)}
                          </Table.Td>
                          <Table.Td>
                            <Progress
                              value={
                                maxMonthlyExpenses > 0
                                  ? (month.expenses / maxMonthlyExpenses) * 100
                                  : 0
                              }
                              color="red"
                              size="sm"
                              aria-label={`Spending in ${formatMonth(month.year, month.month)}`}
                            />
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            </Stack>

            {isFetching && (
              <Text size="xs" c="dimmed">
                Updating…
              </Text>
            )}
          </>
        )}
      </Stack>
    </Paper>
  );
}

export default FinancialSummary;
