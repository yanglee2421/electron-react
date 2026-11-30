import {
  Box,
  Breadcrumbs,
  Link,
  Toolbar,
  Typography,
  useScrollTrigger,
  useTheme,
} from "@mui/material";
import { normalizePathname } from "@yotulee/run";
import React from "react";
import { Link as RouterLink, useLocation } from "react-router";
import { AlwaysOnTop } from "../always-on-top";
import { MobileModeButton } from "../mobile";
import { ModeToggle } from "../theme";

const createSegmentAlias = () => {
  const segmentAlias = new Map([
    ["hxzy", "成都北车辆段"],
    ["jtv", "京天威统型"],
    ["jtv_guangzhoubei", "广州北车辆段"],
    ["jtv_guangzhoujibaoduan", "广州机保段"],
    ["guangzhoucheliang", "广州车辆厂"],
    ["kh", "安康车辆段"],
    ["verifies", "日常校验"],
    ["verify", "日常校验"],
    ["quartor", "季度校验"],
    ["annual", "年度校验"],
    ["setting", "设置"],
    ["detection", "现车作业"],
    ["detections", "现车作业"],
    ["verify", "日常校验"],
    ["quartors", "季度校验"],
    ["settings", "设置"],
    ["setting", "设置"],
    ["log", "日志"],
    ["md5_backup_image", "图片备份"],
    ["lab", "实验室"],
    ["help", "帮助"],
    ["chr53a", "探伤记录表"],
    ["anniversary", "年度校验"],
    ["chr503", "年度性能校验表"],
    ["chr501", "日常性能校验表"],
    ["chr501", "日常性能校验表"],
    ["plc", "PLC助手"],
    ["qt", "信创版软件"],
    ["fuzhoudong", "福州东车辆段"],
    ["hangzhoubei", "杭州北车辆段"],
    ["dynamic", "动态信噪比"],
    ["print", "打印"],
    ["missed_rate", "检测漏检率"],
    ["repetitiveness", "重复性检测"],
    ["false_positive", "误判率"],
    ["db_consistency", "灵敏度一致性"],
  ]);

  return segmentAlias;
};

const calculateAlias = (segmentAlias: Map<string, string>, title: string) => {
  return segmentAlias.get(title) || title;
};

const calculateBreadcrumbs = (
  pathname: string,
  segmentAlias: Map<string, string>,
) => {
  const segments = normalizePathname(pathname).split("/");

  const breadcrumbs = segments.slice(1).map((segment, index, array) => {
    const title = decodeURIComponent(segment);

    return {
      title: calculateAlias(segmentAlias, title),
      path: Object.is(index + 1, array.length)
        ? void 0
        : normalizePathname(array.slice(0, index + 1).join("/")),
    };
  });
  return breadcrumbs;
};

export const Header = (props: React.PropsWithChildren) => {
  const theme = useTheme();
  const location = useLocation();
  const trigger = useScrollTrigger({ threshold: 0 });
  const segmentAlias = createSegmentAlias();
  const breadcrumbs = calculateBreadcrumbs(location.pathname, segmentAlias);

  return (
    <Toolbar
      component={"header"}
      sx={{
        position: "sticky",
        insetBlockStart: 0,
        zIndex: theme.zIndex.appBar,

        gap: 1,

        backgroundColor: theme.palette.background.default,

        boxShadow: trigger ? theme.shadows[1] : theme.shadows[0],
        transition: theme.transitions.create("box-shadow"),
      }}
    >
      {props.children}
      <Breadcrumbs sx={{ display: { xs: "none", sm: "flex" } }}>
        {breadcrumbs.map((item) => {
          if (item.path) {
            return (
              <Link
                underline="hover"
                color="inherit"
                component={RouterLink}
                to={item.path}
                key={item.path}
              >
                {item.title}
              </Link>
            );
          }

          return <Typography color="textPrimary">{item.title}</Typography>;
        })}
      </Breadcrumbs>
      <Box sx={{ mx: "auto" }} />
      <MobileModeButton />
      <AlwaysOnTop />
      <ModeToggle />
    </Toolbar>
  );
};
