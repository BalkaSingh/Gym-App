import { useState } from "react";

type RegisterFormData = {
  username: string;
  password: string;
}

export default function RegisterScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  return;
}