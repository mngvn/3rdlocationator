import { openStatus } from "../utils/openingHours.js";

export default function OpenStatus({ hours, now }) {
  const status = openStatus(hours, now);
  return status && <span className={status.open ? "is-open" : "is-closed"}>{status.text}</span>;
}
