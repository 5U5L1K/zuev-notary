import { useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";
import Nav from "../components/Nav";
import { supabase } from "../supabaseClient";

export default function DealsPage() {
  const { deals: initialDeals } = useLoaderData();
  const navigate = useNavigate();

  const [deals, setDeals] = useState(initialDeals);

  const handleDelete = async (id) => {
    const { error } = await supabase.from("deals").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setDeals((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div>
      <Nav />
      <h1>Сделки</h1>

      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>ID</th>
            <th>Дата</th>
            <th>Клиент</th>
            <th>Описание</th>
            <th>Общая сумма</th>
            <th>Скидка</th>
            <th>Итоговая сумма</th>
            <th>Комиссионные</th>
            <th>Действия</th>
          </tr>
        </thead>

        <tbody>
          {deals.map((deal) => (
            <tr key={deal.id}>
              <td>{deal.id}</td>
              <td>{deal.deal_date}</td>
              <td>{deal.clients?.name || ""}</td>
              <td>{deal.description}</td>
              <td>{deal.total_amount}</td>
              <td>{deal.total_discount}</td>
              <td>{deal.final_amount}</td>
              <td>{deal.commission}</td>
              <td>
                <button type="button" onClick={() => handleDelete(deal.id)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <br />
      <button type="button" onClick={() => navigate("/deals/create")}>
        Создать сделку
      </button>
    </div>
  );
}
