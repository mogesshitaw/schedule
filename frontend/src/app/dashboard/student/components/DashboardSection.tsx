/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import {
  Grid,
  Card,
  Text,
  Title,
  Group,
  Stack,
  Badge,
  Button,
  Divider,
  ThemeIcon,
  Paper,
  Box,
  ScrollArea,
} from "@mantine/core";
import {
  CalendarDaysIcon,
  BellAlertIcon,
  AcademicCapIcon,
  UserCircleIcon,
  BookmarkSquareIcon,
  MapPinIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchTodayforStudentSchedule, fetchAnnouncements } from "@/store/slices/dashboardSlice";
import { Found } from "@/app/auth/auth";

// Define props interface
interface DashboardSectionProps {
  setActiveSection: (section: string) => void;
}

const DashboardSection: React.FC<DashboardSectionProps> = ({ setActiveSection }) => {
  const dispatch = useAppDispatch();
  const [student, setStudent] = React.useState<any>(null);

  const { todaySchedules, announcements } = useAppSelector(
    (state) => state.dashboard
  );

  React.useEffect(() => {
    const loadData = async () => {
      const userData = await Found();
      setStudent(userData);

      // Filter today's schedule by student's academic details
      if (userData) {
        dispatch(fetchTodayforStudentSchedule({
          department_id: userData.department_id,
          batch_id: userData.batch_id,
          semester_id: userData.semester_id,
          section: userData.section
        }));
      } else {
        dispatch(fetchTodayforStudentSchedule());
      }

      dispatch(fetchAnnouncements());
    };
    loadData();
  }, [dispatch]);

  const stats = [
    {
      label: "My Department",
      value: student?.department_name || "N/A",
      icon: AcademicCapIcon,
      color: "blue"
    },
    {
      label: "Batch & Semester",
      value: student?.is_student ? `${student.batch || ""} - ${student.semester || ""}`.trim() : "N/A",
      icon: BookmarkSquareIcon,
      color: "teal"
    },
    {
      label: "Section",
      value: student?.section || "N/A",
      icon: UserIcon,
      color: "indigo"
    },
  ];

  return (
    <Box p="md">
      <Stack gap="xl">
        {/* Welcome Section */}
        <Paper
          p="xl"
          radius="md"
          style={{
            background: "linear-gradient(135deg, var(--mantine-color-blue-filled) 0%, var(--mantine-color-indigo-filled) 100%)",
            color: "white",
          }}
        >
          <Group justify="space-between" align="center">
            <Stack gap={0}>
              <Title order={1} size="h2" mb={4}>
                Welcome back, {student?.full_name?.split(" ")[0] || "Student"}!
              </Title>
              <Text opacity={0.9} size="lg">
                Stay updated with your schedule and university announcements.
              </Text>
            </Stack>
            <ThemeIcon size={64} radius="xl" variant="white" color="blue" hiddenFrom="xs">
              <UserCircleIcon className="h-10 w-10 text-blue-600" />
            </ThemeIcon>
          </Group>
        </Paper>

        {/* Stats Grid */}
        <Grid>
          {stats.map((stat, index) => (
            <Grid.Col key={index} span={{ base: 12, sm: 4 }}>
              <Card withBorder radius="md" p="md" shadow="sm">
                <Group justify="space-between">
                  <Stack gap={0}>
                    <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                      {stat.label}
                    </Text>
                    <Text fw={700} size="lg">
                      {stat.value}
                    </Text>
                  </Stack>
                  <ThemeIcon
                    color={stat.color}
                    variant="light"
                    size={48}
                    radius="md"
                  >
                    <stat.icon className="h-6 w-6" />
                  </ThemeIcon>
                </Group>
              </Card>
            </Grid.Col>
          ))}
        </Grid>

        <Grid gutter="xl">
          {/* Today's Schedule */}
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Card withBorder radius="md" p="xl" shadow="sm" h="100%">
              <Group justify="space-between" mb="lg">
                <Title order={3} size="h4" className="flex items-center gap-2">
                  <CalendarDaysIcon className="h-6 w-6 text-blue-600" />
                  Today&apos;s Schedule
                </Title>
                <Button
                  variant="subtle"
                  size="xs"
                  onClick={() => setActiveSection("mySchedule")}
                >
                  View Full
                </Button>
              </Group>

              <Divider mb="xl" />

              <Stack gap="md">
                {todaySchedules && todaySchedules.length > 0 ? (
                  todaySchedules.map((item: any) => (
                    <Paper key={item.id} withBorder p="md" radius="sm" className="hover:bg-gray-50 transition-colors">
                      <Grid align="center" gutter="sm">
                        <Grid.Col span={4}>
                          <Stack gap={0}>
                            <Text size="sm" fw={700} c="blue">{item.start_time}</Text>
                            <Text size="xs" c="dimmed">{item.end_time}</Text>
                          </Stack>
                        </Grid.Col>
                        <Grid.Col span={8}>
                          <Stack gap={4}>
                            <Text fw={600} size="sm" lineClamp={1}>{item.course_name}</Text>
                            <Group gap="xs">
                              <Badge size="xs" variant="light" leftSection={<MapPinIcon className="h-3 w-3" />}>
                                {item.location}
                              </Badge>
                            </Group>
                          </Stack>
                        </Grid.Col>
                      </Grid>
                    </Paper>
                  ))
                ) : (
                  <Stack align="center" py="xl" gap="xs">
                    <CalendarDaysIcon className="h-12 w-12 text-gray-300" />
                    <Text c="dimmed" ta="center">
                      No classes scheduled for today.
                    </Text>
                  </Stack>
                )}
              </Stack>
            </Card>
          </Grid.Col>

          {/* Announcements & Quick Actions */}
          <Grid.Col span={{ base: 12, md: 5 }}>
            <Stack gap="xl">
              {/* Announcements Section */}
              <Card withBorder radius="md" p="xl" shadow="sm">
                <Group justify="space-between" mb="lg">
                  <Title order={3} size="h4" className="flex items-center gap-2">
                    <BellAlertIcon className="h-6 w-6 text-orange-500" />
                    Recent Announcements
                  </Title>
                </Group>

                <Divider mb="lg" />

                <ScrollArea h={200} offsetScrollbars>
                  <Stack gap="md">
                    {announcements && announcements.length > 0 ? (
                      announcements.slice(0, 5).map((ann: any) => (
                        <Box key={ann.id}>
                          <Stack gap={4}>
                            <Group justify="space-between" align="flex-start" wrap="nowrap">
                              <Text size="sm" fw={600} lineClamp={1}>{ann.title}</Text>
                              <Badge size="xs" color={ann.priority === "high" ? "red" : "blue"} variant="dot">
                                {ann.priority}
                              </Badge>
                            </Group>
                            <Text size="xs" c="dimmed" lineClamp={2}>{ann.message}</Text>
                            <Text size="8px" c="dimmed" tt="uppercase">
                              {new Date(ann.created_at).toLocaleDateString()}
                            </Text>
                          </Stack>
                          <Divider variant="dotted" mt="sm" />
                        </Box>
                      ))
                    ) : (
                      <Text c="dimmed" ta="center" py="md">No new announcements.</Text>
                    )}
                  </Stack>
                </ScrollArea>

                <Button
                  fullWidth
                  variant="light"
                  mt="xl"
                  onClick={() => setActiveSection("announcements")}
                >
                  View All
                </Button>
              </Card>
            </Stack>
          </Grid.Col>
        </Grid>
      </Stack>
    </Box>
  );
};

export default DashboardSection;
