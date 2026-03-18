import { useLoaderData } from "react-router-dom";
import Nav from "../components/Nav";

export default function ReportsPage() {
  const { deals } = useLoaderData();

  const totalAmount = deals.reduce(
    (sum, item) => sum + Number(item.total_amount || 0),
    0,
  );

  const totalDiscount = deals.reduce(
    (sum, item) => sum + Number(item.total_discount || 0),
    0,
  );

  const totalCommission = deals.reduce(
    (sum, item) => sum + Number(item.commission || 0),
    0,
  );

  return (
    <div>
      <Nav />
      <h1>Отчёты</h1>

      <p>Количество сделок: {deals.length}</p>
      <p>Общая сумма сделок: {totalAmount.toFixed(2)}</p>
      <p>Общая сумма скидок: {totalDiscount.toFixed(2)}</p>
      <p>Общая сумма комиссионных: {totalCommission.toFixed(2)}</p>

      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>ID</th>
            <th>Дата</th>
            <th>Описание</th>
            <th>Общая сумма</th>
            <th>Скидка</th>
            <th>Итоговая сумма</th>
            <th>Комиссионные</th>
          </tr>
        </thead>

        <tbody>
          {deals.map((deal) => (
            <tr key={deal.id}>
              <td>{deal.id}</td>
              <td>{deal.deal_date}</td>
              <td>{deal.description}</td>
              <td>{deal.total_amount}</td>
              <td>{deal.total_discount}</td>
              <td>{deal.final_amount}</td>
              <td>{deal.commission}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
