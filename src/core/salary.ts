/**
 * Hourly cost of an employee, in cents: yearly gross pay plus employer costs, over the hours worked
 * in a year.
 */
export function hourlyFromSalary(yearlyGross: number, employerPercent: number, hours: number) {
  return Math.round((yearlyGross * (100 + employerPercent)) / hours);
}
