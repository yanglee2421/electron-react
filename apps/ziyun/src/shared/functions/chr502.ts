import { numberIs } from "@yanglee2421/utils";

export const calculateMaxDiff = (...numbers: (number | undefined)[]) => {
  if (numbers.every((num) => numberIs(num))) {
    return Math.max(...numbers) - Math.min(...numbers);
  }

  return Number.NaN;
};

export const calculateResult = (left: number, right: number): string => {
  if (!numberIs(left)) {
    return "";
  }

  if (!numberIs(right)) {
    return "";
  }

  if (left > 60) {
    return "不合格";
  }

  if (right > 60) {
    return "不合格";
  }

  return "合格";
};
