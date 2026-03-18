import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function Nav() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div>
      <div>
        <Link to="/clients">Клиенты</Link> <Link to="/services">Услуги</Link>{" "}
        <Link to="/discounts">Скидки</Link> <Link to="/deals">Сделки</Link>{" "}
        <Link to="/reports">Отчёты</Link>{" "}
        <button onClick={handleLogout}>Выйти</button>
      </div>
      <hr />
    </div>
  );
}
