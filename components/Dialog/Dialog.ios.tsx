import { DialogProps } from "@/constants/enums";
import { Alert, Button, Host, Text } from "@expo/ui/swift-ui";

export default function Dialog({
  title,
  text,
  confirmMessage,
  dismissMessage,
  visible,
  onClose,
  onConfirm,
  roles,
}: DialogProps) {
  return (
    <Host style={{ flex: 1 }}>
      <Alert
        title={title}
        isPresented={visible}
        onIsPresentedChange={visible ? onClose : undefined}
      >
        <Alert.Actions>
          {confirmMessage && (
            <Button
              label={confirmMessage}
              onPress={onConfirm}
              role={roles?.confirm}
            />
          )}
          <Button label={dismissMessage} role={roles?.dismiss ?? "cancel"} />
        </Alert.Actions>
        <Alert.Message>
          <Text>{text}</Text>
        </Alert.Message>
      </Alert>
    </Host>
  );
}
