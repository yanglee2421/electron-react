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
import * as mathjs from "mathjs";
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

type FlawType = typeof schema.quartorsData.$inferSelect;

class FlawCell {
  private _aave: mathjs.MathType | null = null;
  private _aaveNode: string | null = null;
  private _xNode: string | null = null;

  private flaw: FlawType | null;
  constructor(flaw: FlawType | null) {
    this.flaw = flaw;
  }

  /**@abstract
   * Get the aave value of the flaw
   */
  get aave() {
    if (this._aave) {
      return this._aave;
    }

    const value = this.flaw?.fFWValue || 0;
    this._aave = mathjs.multiply(
      mathjs.bignumber(100),
      mathjs.divide(mathjs.bignumber(value), mathjs.bignumber(255)),
    );

    return this._aave;
  }
  /**@abstract
   * Show flaw aave in the cell, if flaw is null, return empty string
   */
  get aaveNode() {
    if (this._aaveNode) {
      return this._aaveNode;
    }

    if (typeof this.flaw?.fFWValue !== "number") {
      return "";
    }

    const formated = mathjs.format(this.aave, {
      precision: 1,
      notation: "fixed",
    });

    this._aaveNode = formated + "%";

    return this._aaveNode;
  }

  /**
   * Show flaw x position in the cell, if flaw is null, return empty string
   */
  get xNode() {
    if (this._xNode) {
      return this._xNode;
    }

    if (typeof this.flaw?.fltValueX !== "number") {
      return "";
    }

    this._xNode = mathjs.format(this.flaw.fltValueX, {
      precision: 0,
      notation: "fixed",
    });

    return this._xNode;
  }
}

class BigNumberCell {
  private _node: string | null = null;

  private originValue: mathjs.BigNumber;
  constructor(value: mathjs.BigNumber) {
    this.originValue = value;
  }

  get node() {
    if (this._node) {
      return this._node;
    }

    const formated = mathjs.format(this.originValue, {
      precision: 1,
      notation: "fixed",
    });

    this._node = formated + "%";

    return this._node;
  }

  get value() {
    return this.originValue;
  }
}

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

      const column = flaws.map((flaw) => new FlawCell(flaw));

      map.set(row.szIDs, column);

      return map;
    }, new Map<string | null, FlawCell[]>());

    /**
     * 算出每个伤的aave平均值，并存入meanColumn中
     * 用于渲染表格的Aave列
     * 同时以此计算每个伤的aave与平均值的差值，并存入meanDiffTable中
     */
    const meanColumn = of(30).reduce<BigNumberCell[]>((column, _, index) => {
      const input = rows.map((row) => {
        const flawCells = flawCellTable.get(row.szIDs) || [];

        return mathjs.bignumber(flawCells[index].aave.toString());
      });

      const value = mathjs.mean(input);
      const bigNumberCell = new BigNumberCell(value);

      column.push(bigNumberCell);

      return column;
    }, []);

    /**
     * 算出每个伤的aave与平均值的差值，并存入meanDiffTable中
     * 以便后续计算Δ和Re
     */
    const differenceTable = [...flawCellTable].reduce(
      (map, [key, flawCells]) => {
        const column = flawCells.map((flawCell, index) => {
          const meanValue = meanColumn[index].value;
          const diffValue = mathjs.abs(
            mathjs.subtract(flawCell.aave, meanValue),
          );
          const bigNumber = mathjs.bignumber(diffValue.toString());

          return { diff: new BigNumberCell(bigNumber), flawCell };
        });

        map.set(key, column);

        return map;
      },
      new Map<string | null, { diff: BigNumberCell; flawCell: FlawCell }[]>(),
    );

    /**
     * 算出每个伤的aave与平均值的差值的最大值，并存入deltaColumn中
     * 并记录最大差值的那flawCell
     * 以便后续计算Re
     */
    const deltaColumn = of(30).reduce<
      { delta: BigNumberCell; a0?: FlawCell }[]
    >((column, _, index) => {
      const diffToFlawCell = new Map<string, FlawCell>();
      const input = rows.map((row) => {
        const meanDiffCells = differenceTable.get(row.szIDs) || [];
        const item = meanDiffCells[index];
        const key = item.diff.value.toString();

        diffToFlawCell.set(key, item.flawCell);

        return key;
      });

      const value = mathjs.max(input.map((v) => mathjs.bignumber(v)));
      const a0 = diffToFlawCell.get(value.toString());
      const bigNumberCell = { delta: new BigNumberCell(value), a0 };

      column.push(bigNumberCell);

      return column;
    }, []);

    const reColumn = deltaColumn.map((deltaCell, index) => {
      const a0 = deltaCell.a0;

      if (!a0) {
        throw new Error("A0 is falsy");
      }

      const aave = meanColumn[index].value;
      const mathType = mathjs.multiply(
        20,
        mathjs.log10(mathjs.bignumber(mathjs.divide(a0.aave, aave).toString())),
      );

      return new BigNumberCell(mathjs.bignumber(mathType.toString()));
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
                    <Cell>部位</Cell>
                    <Cell>左穿透</Cell>
                    <Cell height={RowHeight * 3}>{"左\n卸\n荷\n槽"}</Cell>
                    <Cell height={RowHeight * 11}>{"左\n轮\n座"}</Cell>
                    <Cell>右穿透</Cell>
                    <Cell height={RowHeight * 3}>{"左\n卸\n荷\n槽"}</Cell>
                    <Cell height={RowHeight * 11}>{"左\n轮\n座"}</Cell>
                  </Col>
                  <Col>
                    <Cell>编号</Cell>
                    {of((1 + 3 + 11) * 2).map((i) => {
                      return <Cell key={i}>{calcRowNo(i)}</Cell>;
                    })}
                  </Col>
                  <Col>
                    <Cell>端面</Cell>
                    {flawCellTable
                      .get(rows[0].szIDs)
                      ?.map((flawCell, index) => {
                        return <Cell key={index}>{flawCell.xNode}</Cell>;
                      })}
                  </Col>
                  <Col>
                    <Cell>Aave</Cell>
                    {meanColumn.map((value, index) => {
                      return <Cell key={index}>{value.node}</Cell>;
                    })}
                  </Col>
                  {rows.map((row, index) => {
                    return (
                      <React.Fragment key={row.recID}>
                        <Col>
                          <Cell>{`A${index + 1}`}</Cell>
                          {flawCellTable
                            .get(rows[index].szIDs)
                            ?.map((flawCell, flawIndex) => {
                              return (
                                <Cell key={flawIndex}>{flawCell.aaveNode}</Cell>
                              );
                            })}
                        </Col>
                        <Col>
                          <Cell>{`ΔA${index + 1}`}</Cell>
                          {differenceTable
                            .get(rows[index].szIDs)
                            ?.map((value, flawIndex) => {
                              return (
                                <Cell key={flawIndex}>{value.diff.node}</Cell>
                              );
                            })}
                        </Col>
                      </React.Fragment>
                    );
                  })}
                  <Col>
                    <Cell>Δ</Cell>
                    {deltaColumn.map((cell, index) => {
                      return <Cell key={index}>{cell.delta.node}</Cell>;
                    })}
                  </Col>
                  <Col>
                    <Cell>Re</Cell>
                    {reColumn.map((i, index) => {
                      return <Cell key={index}>{i.node}</Cell>;
                    })}
                  </Col>
                  <Col>
                    <Cell>结论</Cell>
                    {of((1 + 3 + 11) * 2).map((i) => {
                      return <Cell key={i}>{i}</Cell>;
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
