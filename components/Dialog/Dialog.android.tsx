import { DialogProps } from "@/constants/enums";
import { AlertDialog, Host, Text, TextButton } from "@expo/ui/jetpack-compose";

export default function Dialog({
  title,
  text,
  confirmMessage,
  dismissMessage,
  visible,
  onClose,
  onConfirm,
}: DialogProps) {
  return (
    <Host matchContents>
      {visible && (
        <AlertDialog onDismissRequest={onClose}>
          <AlertDialog.Title>
            <Text>{title}</Text>
          </AlertDialog.Title>
          <AlertDialog.Title>
            <Text style={{ typography: "displayLarge" }}>{title}</Text>
          </AlertDialog.Title>
          <AlertDialog.Text>
            <Text>{text}</Text>
          </AlertDialog.Text>
          <AlertDialog.ConfirmButton>
            <TextButton onClick={onConfirm}>
              <Text>{confirmMessage}</Text>
            </TextButton>
          </AlertDialog.ConfirmButton>
          <AlertDialog.DismissButton>
            <TextButton onClick={onClose}>
              <Text>{dismissMessage}</Text>
            </TextButton>
          </AlertDialog.DismissButton>
        </AlertDialog>
      )}
    </Host>
  );
}
