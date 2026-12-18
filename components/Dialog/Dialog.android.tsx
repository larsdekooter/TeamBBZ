import { Colors, DialogProps } from "@/constants/enums";
import { AlertDialog, Host, Text, TextButton } from "@expo/ui/jetpack-compose";

export default function Dialog({
  title,
  text,
  confirmMessage,
  dismissMessage,
  visible,
  onClose,
  onConfirm,
  colors,
}: DialogProps) {
  return (
    <Host matchContents>
      {visible && (
        <AlertDialog onDismissRequest={onClose}>
          <AlertDialog.Title>
            <Text style={{ fontWeight: "bold" }}>{title}</Text>
          </AlertDialog.Title>
          <AlertDialog.Title>
            <Text style={{ typography: "displayLarge" }}>{title}</Text>
          </AlertDialog.Title>
          <AlertDialog.Text>
            <Text>{text}</Text>
          </AlertDialog.Text>
          {confirmMessage && (
            <AlertDialog.ConfirmButton>
              <TextButton onClick={onConfirm}>
                <Text color={colors?.confirm}>{confirmMessage}</Text>
              </TextButton>
            </AlertDialog.ConfirmButton>
          )}
          <AlertDialog.DismissButton>
            <TextButton onClick={onClose}>
              <Text color={colors?.dismiss}>{dismissMessage}</Text>
            </TextButton>
          </AlertDialog.DismissButton>
        </AlertDialog>
      )}
    </Host>
  );
}
