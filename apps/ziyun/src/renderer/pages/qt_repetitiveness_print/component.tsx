import { fetchQT502 } from "#renderer/api/qt";
import { Loading } from "#renderer/components/Loading";
import {
  Cell,
  Col,
  PageHeader,
  ReportTitle,
  Row,
} from "#renderer/components/pdf";
import { of } from "#shared/functions/array";
import { CellHeightContext, styles } from "#shared/instances/styles";
import { FlawHelper } from "#shared/qt-flaw-helper";
import { Home } from "@mui/icons-material";
import { Alert, AlertTitle, Button } from "@mui/material";
import { Document, Page, PDFViewer, View } from "@react-pdf/renderer";
import { useQuery } from "@tanstack/react-query";
import type { schema } from "@yanglee2421/external-db";
import { isClamped, mapGroupBy } from "@yotulee/run";
import React from "react";
import { Link, useSearchParams } from "react-router";

const calcRowNo = (i: number) => {
  if (i === 1) {
    return i;
  }

  if (isClamped(i, 2, 4)) {
    return i - 1;
  }

  if (isClamped(i, 5, 15)) {
    return i - 4;
  }

  if (i === 16) {
    return i - 15;
  }

  if (isClamped(i, 17, 19)) {
    return i - 16;
  }

  if (isClamped(i, 20, 30)) {
    return i - 19;
  }

  return 0;
};

const calcA = (value: number) => {
  return (100 * value) / 255;
};

const calcAave = (values: number[]) => {
  const sum = values.reduce((acc, cur) => acc + cur, 0);

  return sum / values.length;
};

const calcDelta = (a: number, aave: number) => {
  return Math.abs(a - aave);
};

const calcMaxDelta = (values: number[]) => {
  const mathValue = Math.max(...values);

  return mathValue;
};

const calcRe = (a0: number, aave: number) => {
  return Math.abs(20 * Math.log10(a0 / aave));
};

const calcResult = (re: number) => {
  return re < 3 ? "合格" : "不合格";
};

const isNum = (value: unknown): value is number => {
  if (typeof value !== "number") {
    return false;
  }

  if (Number.isNaN(value)) {
    return false;
  }

  return true;
};

type FlawType = typeof schema.quartorsData.$inferSelect;

class RowData {
  readonly flaws: Array<FlawType | null>;
  readonly flawX: string = "";
  readonly aave: number | null = null;
  readonly a1: number | null = null;
  readonly a2: number | null = null;
  readonly a3: number | null = null;
  readonly a4: number | null = null;
  readonly a5: number | null = null;
  readonly deltaA1: number | null = null;
  readonly deltaA2: number | null = null;
  readonly deltaA3: number | null = null;
  readonly deltaA4: number | null = null;
  readonly deltaA5: number | null = null;
  readonly delta: number | null = null;
  readonly re: number | null = null;
  readonly result: string = "";

  constructor(flaws: Array<FlawType | null>) {
    this.flaws = flaws;

    const x = this.flaws.at(0)?.fltValueX;
    const val1 = this.flaws.at(0)?.fFWValue;
    const val2 = this.flaws.at(1)?.fFWValue;
    const val3 = this.flaws.at(2)?.fFWValue;
    const val4 = this.flaws.at(3)?.fFWValue;
    const val5 = this.flaws.at(4)?.fFWValue;

    if (typeof x === "number") {
      this.flawX = x.toFixed(0);
    }

    if (typeof val1 === "number") {
      this.a1 = calcA(val1);
    }

    if (typeof val2 === "number") {
      this.a2 = calcA(val2);
    }

    if (typeof val3 === "number") {
      this.a3 = calcA(val3);
    }

    if (typeof val4 === "number") {
      this.a4 = calcA(val4);
    }

    if (typeof val5 === "number") {
      this.a5 = calcA(val5);
    }

    const aValues = [this.a1, this.a2, this.a3, this.a4, this.a5];
    const everyAOk = aValues.every((v) => typeof v === "number");

    if (everyAOk) {
      this.aave = calcAave(aValues);
    }

    if (isNum(this.aave) && isNum(this.a1)) {
      this.deltaA1 = calcDelta(this.a1, this.aave);
    }

    if (isNum(this.aave) && isNum(this.a2)) {
      this.deltaA2 = calcDelta(this.a2, this.aave);
    }

    if (isNum(this.aave) && isNum(this.a3)) {
      this.deltaA3 = calcDelta(this.a3, this.aave);
    }

    if (isNum(this.aave) && isNum(this.a4)) {
      this.deltaA4 = calcDelta(this.a4, this.aave);
    }

    if (isNum(this.aave) && isNum(this.a5)) {
      this.deltaA5 = calcDelta(this.a5, this.aave);
    }

    const deltaValues = [
      this.deltaA1,
      this.deltaA2,
      this.deltaA3,
      this.deltaA4,
      this.deltaA5,
    ];
    const everyDeltaOk = deltaValues.every((v) => typeof v === "number");

    if (everyDeltaOk) {
      this.delta = calcMaxDelta(deltaValues);
    }

    let a0: number | null;

    switch (this.delta) {
      case this.deltaA1:
        a0 = this.a1;
        break;
      case this.deltaA2:
        a0 = this.a2;
        break;
      case this.deltaA3:
        a0 = this.a3;
        break;
      case this.deltaA4:
        a0 = this.a4;
        break;
      case this.deltaA5:
        a0 = this.a5;
        break;
      default:
        a0 = null;
    }

    if (isNum(this.aave) && isNum(a0)) {
      this.re = calcRe(a0, this.aave);
    }

    if (isNum(this.re)) {
      this.result = calcResult(this.re);
    }
  }
}

interface NumberCellProps {
  value: number | null;
  precision?: number;
}
const NumberCell = (props: NumberCellProps) => {
  const { value, precision = 1 } = props;

  return (
    <Cell>{typeof value === "number" ? value.toFixed(precision) : ""}</Cell>
  );
};

export const Component = () => {
  const RowHeight = React.use(CellHeightContext);

  const [search] = useSearchParams();
  const user = search.get("user");
  const zx = search.get("zx");
  const date = search.get("date");
  const ids = search.getAll("row");
  const query = useQuery(
    fetchQT502({
      ids,
      user: user || "",
      zx: zx || "",
      date: date || "",
    }),
  );

  const renderQuery = () => {
    if (query.isPending) {
      return <Loading />;
    }

    if (query.isError) {
      return (
        <Alert>
          <AlertTitle>错误</AlertTitle>
          {query.error.message}
          <div></div>
          <Button
            component={Link}
            to={{ pathname: "/" }}
            variant="contained"
            color="error"
            sx={{ mt: 1 }}
            startIcon={<Home />}
          >
            回到首页
          </Button>
        </Alert>
      );
    }

    const { rows, datas } = query.data;
    const flawMap = mapGroupBy(datas, (i) => i.szIDs);
    const helperMap = new Map(
      Array.from(flawMap).map(([key, value]) => [key, new FlawHelper(value)]),
    );

    const flawCellTable = rows.reduce((map, row) => {
      const helper = helperMap.get(row.szIDs);
      const leftCt = helper?.leftCt || null;
      const leftXhc = helper?.leftXhc || [];
      const leftLz = helper?.leftLz || [];
      const rightCt = helper?.rightCt || null;
      const rightXhc = helper?.rightXhc || [];
      const rightLz = helper?.rightLz || [];
      const flaws: Array<FlawType | null> = [
        leftCt,
        ...leftXhc,
        ...leftLz,
        rightCt,
        ...rightXhc,
        ...rightLz,
      ];

      map.set(row.szIDs, flaws);

      return map;
    }, new Map<string | null, Array<FlawType | null>>());

    const dataTable = of(30).map((_, index) => {
      const flaws = rows.map((row) => {
        return flawCellTable.get(row.szIDs)?.at(index) || null;
      });

      return new RowData(flaws);
    });

    return (
      <PDFViewer
        showToolbar
        style={{ width: "100%", height: "100%", border: 0, flex: 1 }}
      >
        <Document
          title="CHR503"
          creator="超声波自动探伤机"
          producer="武铁紫云接口面板"
        >
          <Page size={"A4"} style={[styles.page]}>
            <PageHeader>辆货统-503</PageHeader>
            <View>
              <ReportTitle>
                铁路货车轮轴B/C型显示超声波自动探伤系统重复性检测评定记录
              </ReportTitle>
              <View style={[styles.borderBL]}>
                <Row>
                  <Col>
                    <Cell height={RowHeight * 1.5}>部位</Cell>
                    <Cell>左穿透</Cell>
                    <Cell height={RowHeight * 3}>{"左\n卸\n荷\n槽"}</Cell>
                    <Cell height={RowHeight * 11}>{"左\n轮\n座"}</Cell>
                    <Cell>右穿透</Cell>
                    <Cell height={RowHeight * 3}>{"左\n卸\n荷\n槽"}</Cell>
                    <Cell height={RowHeight * 11}>{"左\n轮\n座"}</Cell>
                  </Col>
                  <Col>
                    <Cell height={RowHeight * 1.5}>编号</Cell>
                    {of((1 + 3 + 11) * 2).map((i) => {
                      return <Cell key={i}>{calcRowNo(i)}</Cell>;
                    })}
                  </Col>
                  <Col>
                    <Cell height={RowHeight * 1.5}>端面</Cell>
                    {dataTable.map((row, index) => {
                      return <Cell key={index}>{row.flawX}</Cell>;
                    })}
                  </Col>
                  <Col>
                    <Cell height={RowHeight * 1.5}>{`Aave\n(%)`}</Cell>
                    {dataTable.map((row, index) => {
                      return <NumberCell key={index} value={row.aave} />;
                    })}
                  </Col>
                  {rows.map((record, recIndex) => {
                    return (
                      <React.Fragment key={record.recID}>
                        <Col>
                          <Cell
                            height={RowHeight * 1.5}
                          >{`A${recIndex + 1}\n(%)`}</Cell>
                          {dataTable.map((row, rowIndex) => {
                            let value: number | null;

                            switch (recIndex) {
                              case 0:
                                value = row.a1;
                                break;
                              case 1:
                                value = row.a2;
                                break;
                              case 2:
                                value = row.a3;
                                break;
                              case 3:
                                value = row.a4;
                                break;
                              case 4:
                                value = row.a5;
                                break;
                              default:
                                value = null;
                                break;
                            }

                            return <NumberCell key={rowIndex} value={value} />;
                          })}
                        </Col>
                        <Col>
                          <Cell
                            height={RowHeight * 1.5}
                          >{`ΔA${recIndex + 1}`}</Cell>
                          {dataTable.map((row, rowIndex) => {
                            let value: number | null;

                            switch (recIndex) {
                              case 0:
                                value = row.deltaA1;
                                break;
                              case 1:
                                value = row.deltaA2;
                                break;
                              case 2:
                                value = row.deltaA3;
                                break;
                              case 3:
                                value = row.deltaA4;
                                break;
                              case 4:
                                value = row.deltaA5;
                                break;
                              default:
                                value = null;
                                break;
                            }

                            return <NumberCell key={rowIndex} value={value} />;
                          })}
                        </Col>
                      </React.Fragment>
                    );
                  })}
                  <Col>
                    <Cell height={RowHeight * 1.5}>Δ</Cell>
                    {dataTable.map((row, index) => {
                      return <NumberCell key={index} value={row.delta} />;
                    })}
                  </Col>
                  <Col>
                    <Cell height={RowHeight * 1.5}>Re</Cell>
                    {dataTable.map((row, index) => {
                      return (
                        <NumberCell key={index} value={row.re} precision={2} />
                      );
                    })}
                  </Col>
                  <Col>
                    <Cell height={RowHeight * 1.5}>结论</Cell>
                    {dataTable.map((row, index) => {
                      return <Cell key={index}>{row.result}</Cell>;
                    })}
                  </Col>
                </Row>
              </View>
            </View>
          </Page>
        </Document>
      </PDFViewer>
    );
  };

  return renderQuery();
};
