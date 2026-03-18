import { useState } from "react";
import { supabase } from "../supabaseClient";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Ссылка для входа отправлена на почту");
      setEmail("");
    }

    setLoading(false);
  };

  return (
    <div>
      <h1>Нотариальная контора</h1>
      <h2>Вход</h2>

      <form onSubmit={handleLogin}>
        <div>
          <input
            type="email"
            placeholder="Введите email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div style={{ marginTop: "12px" }}>
          <button type="submit" disabled={loading}>
            {loading ? "Отправка..." : "Войти"}
          </button>
        </div>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}
