import { Status } from "../lib/store";
import Icon from "./Icon";
import { STATUS_ICON } from "./statusIcon";

export default function StatusPill({ status }: { status: Status }) {
  return (
    <span className="pill gap-1" data-s={status}>
      <Icon name={STATUS_ICON[status]} size={11} />
      {status}
    </span>
  );
}
