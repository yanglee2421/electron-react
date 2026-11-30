import { fetchVerifyById } from "#renderer/api/qt";
import { Loading } from "#renderer/components/Loading";
import { Print } from "@mui/icons-material";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";

export const Component = () => {
  const params = useParams();
  const query = useQuery(fetchVerifyById(params.id!));

  const renderQuery = () => {
    if (query.isPending) {
      return <Loading />;
    }

    if (query.isError) {
      return (
        <Alert>
          <AlertTitle>错误</AlertTitle>
          {query.error.message}
        </Alert>
      );
    }

    return (
      <Card>
        <CardHeader title="校验记录详情" subheader={params.id} />
        <CardContent>
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              flexDirection: { xs: "column", sm: "row" },
            }}
          >
            <Button
              startIcon={<Print />}
              component={Link}
              to={`/qt/verifies/${params.id}/501`}
              variant="outlined"
            >
              日常性能校验表
            </Button>
            <Button
              startIcon={<Print />}
              component={Link}
              to={`/qt/verifies/${params.id}/db_consistency`}
              variant="outlined"
            >
              灵敏度一致性校验表
            </Button>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return renderQuery();
};
