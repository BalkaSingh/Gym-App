import { useSession } from "@/components/auth/ctx";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ErrorMessage from "@/components/ui/ErrorMessage";
import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import SuccessMessage from "@/components/ui/SuccessMessage";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";

type PwReset = {
  email: string
}

export default function PasswordResetPage() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const { control, handleSubmit } = useForm<PwReset>({ defaultValues: { email: "" }});
  const { sendPasswordResetEmail } = useSession();

  const sendResetLink = async (data: PwReset) => {
    setLoading(true);
    try {
      await sendPasswordResetEmail(data.email);
      setSuccess("Check your inbox for the password reset link")
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <Loading size="large"/>
  }

  return (
    <Container>
      <View style={style.resetContainer}>
        <PageHeading text="Password reset"/>
        <FormInput
          control={control}
          name="email"
          placeholder="Enter email"
          secureTextEntry={false}
          rules={{required: true}}
          width="30"
        />
        <Button text="Send password reset email" onPress={handleSubmit(sendResetLink)} width="20" />
        { error && <ErrorMessage message={error} /> }
        { success && <SuccessMessage message={success} /> }
      </View>
    </Container>
  )
};

const style = StyleSheet.create({
  resetContainer: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20
  }
});
