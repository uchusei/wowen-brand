import { Pill } from "@wowen/design-system";
import { Download } from "@wowen/design-system/icons";

type DownloadButtonProps = {
  href: string;
  download: string;
  label: string;
};

export function DownloadButton({ href, download, label }: DownloadButtonProps) {
  return <Pill as="a" href={href} download={download}><Download />{label}</Pill>;
}
