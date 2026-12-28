import { titleCase } from './titleCase';

test.each([
  ['State minimum wage rises to $17.40; exempt salary floor to $72,384', 'State Minimum Wage Rises to $17.40; Exempt Salary Floor to $72,384'],
  ['Leeper v. Shipt argued and submitted: the headless PAGA question', 'Leeper v. Shipt Argued and Submitted: The Headless PAGA Question'],
  ['Wage & hour', 'Wage & Hour'],
  ['New laws: stay-or-pay delay, wage-theft grants', 'New Laws: Stay-or-Pay Delay, Wage-Theft Grants'],
  ['Statutory maximum vs. award', 'Statutory Maximum vs. Award'],
  ["San Jose wins appeal over firefighters' overtime rate", "San Jose Wins Appeal Over Firefighters' Overtime Rate"],
])('%s', (input, expected) => {
  expect(titleCase(input)).toBe(expected);
});
