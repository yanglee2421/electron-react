import type { Verify } from "#main/features/mdb/types";
import { useUpload501 } from "#renderer/api/hxzy";
import { fetchUser, fetchVerifies } from "#renderer/api/mdb";
import { Loading, PendingIcon } from "#renderer/components/Loading";
import { ScrollToTopButton } from "#renderer/components/scroll";
import { cellPaddingMap, rowsPerPageOptions } from "#renderer/lib/constants";
import { RefreshOutlined, Upload } from "@mui/icons-material";
import {
  Alert,
  AlertTitle,
  Autocomplete,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { useQuery } from "@tanstack/react-query";
import {
  columnVisibilityFeature,
  createColumnHelper,
  rowPaginationFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import dayjs from "dayjs";
import React from "react";
import { toast } from "react-toastify";

const features = tableFeatures({
  rowPaginationFeature,
  columnVisibilityFeature,
});
const columnHelper = createColumnHelper<typeof features, Verify>();
const columns = columnHelper.columns([
  columnHelper.display({
    id: "action",
    header: "上传",
    cell: (row) => {
      const upload = useUpload501();

      return (
        <IconButton
          onClick={() => {
            upload.mutate(row.row.original.szIDs, {
              onError: (error) => {
                toast.error(error.message);
              },
              onSuccess: () => {
                toast.success(`上传${row.row.original.szIDs}成功`);
              },
            });
          }}
          disabled={upload.isPending}
        >
          <PendingIcon isPending={upload.isPending}>
            <Upload />
          </PendingIcon>
        </IconButton>
      );
    },
  }),
  columnHelper.accessor("szWHModel", { header: "轴型", footer: "轴型" }),
  columnHelper.accessor("szUsername", { header: "检测员", footer: "检测员" }),
  columnHelper.accessor("tmNow", {
    header: "时间",
    footer: "时间",
    cell: ({ getValue }) => {
      const tmnow = getValue();
      if (!tmnow) return null;

      return new Date(tmnow).toLocaleString();
    },
  }),
]);

export const Component = () => {
  const [date, setDate] = React.useState<dayjs.Dayjs | null>(() => dayjs());
  const [pageIndex, setPageIndex] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(100);
  const [user, setUser] = React.useState("");
  const [zx, setZx] = React.useState("");

  const query = useQuery(
    fetchVerifies({
      pageIndex,
      pageSize,
      date: date?.toISOString() || "",
      user,
      zx,
    }),
  );

  const usersQuery = useQuery(fetchUser({ pageIndex: 0, pageSize: 1000 }));

  const table = useTable({
    features,
    columns,
    data: query.data?.rows || [],
    getRowId: (row) => row.szIDs,
    manualPagination: true,
  });

  const renderUserSelect = () => {
    if (!usersQuery.isSuccess) {
      return null;
    }

    return (
      <Grid size={{ xs: 12, sm: 6 }}>
        <Autocomplete
          value={user}
          onChange={(_, value) => {
            setUser(value || "");
          }}
          renderInput={(p) => <TextField {...p} label="检测员" />}
          options={
            usersQuery.data ? usersQuery.data.rows.map((r) => r.szUid) : []
          }
          freeSolo
          fullWidth
          loading={usersQuery.isPending}
          loadingText="加载中"
        />
      </Grid>
    );
  };

  const renderRow = () => {
    if (query.isPending) {
      return (
        <TableRow>
          <TableCell colSpan={table.getAllLeafColumns().length} align="center">
            <Loading slotProps={{ box: { sx: { padding: 0 } } }} />
          </TableCell>
        </TableRow>
      );
    }

    if (query.isError) {
      return (
        <TableRow>
          <TableCell colSpan={table.getAllLeafColumns().length}>
            <Alert>
              <AlertTitle>错误</AlertTitle>
              {query.error?.message}
            </Alert>
          </TableCell>
        </TableRow>
      );
    }

    if (!table.getRowCount()) {
      return (
        <TableRow>
          <TableCell colSpan={table.getAllLeafColumns().length} align="center">
            暂无数据
          </TableCell>
        </TableRow>
      );
    }

    return table.getRowModel().rows.map((row) => (
      <TableRow key={row.id}>
        {row.getVisibleCells().map((cell) => (
          <TableCell key={cell.id} padding={cellPaddingMap.get(cell.column.id)}>
            <table.FlexRender cell={cell} />
          </TableCell>
        ))}
      </TableRow>
    ));
  };

  return (
    <Card>
      <ScrollToTopButton />
      <CardHeader
        title="日常校验"
        action={
          <IconButton
            onClick={() => query.refetch()}
            disabled={query.isRefetching}
          >
            <RefreshOutlined />
          </IconButton>
        }
      />
      <CardContent>
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DatePicker
              value={date}
              onChange={(day) => {
                setDate(day);
              }}
              slotProps={{
                textField: {
                  label: "日期",
                  fullWidth: true,
                },
                field: {
                  clearable: true,
                },
              }}
            />
          </Grid>
          {renderUserSelect()}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Autocomplete
              value={zx}
              onChange={(_, value) => setZx(value || "")}
              renderInput={(props) => <TextField {...props} label="轴型" />}
              options={["RE2B", "RD2"]}
              freeSolo
              fullWidth
            />
          </Grid>
        </Grid>
      </CardContent>
      <Divider />
      {query.isFetching && <LinearProgress />}
      <TableContainer>
        <Table sx={{ minWidth: 720 }}>
          <TableHead>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableCell
                    key={header.id}
                    padding={cellPaddingMap.get(header.column.id)}
                  >
                    <table.FlexRender header={header} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
          <TableBody>{renderRow()}</TableBody>
          <TableFooter>
            {table.getFooterGroups().map((footerGroup) => (
              <TableRow key={footerGroup.id}>
                {footerGroup.headers.map((header) => (
                  <TableCell
                    key={header.id}
                    padding={cellPaddingMap.get(header.column.id)}
                  >
                    <table.FlexRender footer={header} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableFooter>
        </Table>
      </TableContainer>
      <TablePagination
        component={"div"}
        count={query.data?.count || 0}
        page={pageIndex}
        rowsPerPage={pageSize}
        rowsPerPageOptions={rowsPerPageOptions}
        onPageChange={(_, page) => {
          setPageIndex(page);
        }}
        onRowsPerPageChange={(e) => {
          setPageSize(Number.parseInt(e.target.value, 10));
        }}
        labelRowsPerPage="每页行数"
      />
    </Card>
  );
};
