import { useState } from "react";
import { useLoaderData } from "react-router-dom";
import Nav from "../components/Nav";
import { supabase } from "../supabaseClient";

export default function DiscountsPage() {
  const { discounts: initialDiscounts } = useLoaderData();

  const [discounts, setDiscounts] = useState(initialDiscounts);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState("Процентная");
  const [discountValue, setDiscountValue] = useState("");
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setName("");
    setDescription("");
    setDiscountType("Процентная");
    setDiscountValue("");
    setEditingId(null);
  };

  const reloadDiscounts = async () => {
    const { data, error } = await supabase
      .from("discounts")
      .select("*")
      .order("id", { ascending: true });

    if (!error) {
      setDiscounts(data || []);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name,
      description,
      discount_type: discountType,
      discount_value: Number(discountValue),
    };

    if (editingId) {
      const { error } = await supabase
        .from("discounts")
        .update(payload)
        .eq("id", editingId);

      if (error) {
        alert(error.message);
        return;
      }
    } else {
      const { error } = await supabase.from("discounts").insert([payload]);

      if (error) {
        alert(error.message);
        return;
      }
    }

    resetForm();
    await reloadDiscounts();
  };

  const handleEdit = (discount) => {
    setEditingId(discount.id);
    setName(discount.name);
    setDescription(discount.description || "");
    setDiscountType(discount.discount_type);
    setDiscountValue(discount.discount_value);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from("discounts").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setDiscounts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div>
      <Nav />
      <h1>Скидки</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Название скидки"
            required
          />
        </div>
        <div>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Описание"
          />
        </div>
        <div>
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value)}
          >
            <option value="Процентная">Процентная</option>
            <option value="Фиксированная">Фиксированная</option>
          </select>
        </div>
        <div>
          <input
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="Значение скидки"
            type="number"
            step="0.01"
            required
          />
        </div>
        <button type="submit">{editingId ? "Сохранить" : "Добавить"}</button>{" "}
        <button type="button" onClick={resetForm}>
          Очистить
        </button>
      </form>

      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            <th>Описание</th>
            <th>Тип</th>
            <th>Значение</th>
            <th>Действия</th>
          </tr>
        </thead>

        <tbody>
          {discounts.map((discount) => (
            <tr key={discount.id}>
              <td>{discount.id}</td>
              <td>{discount.name}</td>
              <td>{discount.description}</td>
              <td>{discount.discount_type}</td>
              <td>{discount.discount_value}</td>
              <td>
                <button type="button" onClick={() => handleEdit(discount)}>
                  Изменить
                </button>{" "}
                <button type="button" onClick={() => handleDelete(discount.id)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
