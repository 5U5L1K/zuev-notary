import { useState } from "react";
import { useLoaderData } from "react-router-dom";
import Nav from "../components/Nav";
import { supabase } from "../supabaseClient";

export default function ServicesPage() {
  const { services: initialServices } = useLoaderData();

  const [services, setServices] = useState(initialServices);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fixedPrice, setFixedPrice] = useState("");
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setName("");
    setDescription("");
    setFixedPrice("");
    setEditingId(null);
  };

  const reloadServices = async () => {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("id", { ascending: true });

    if (!error) {
      setServices(data || []);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name,
      description,
      fixed_price: Number(fixedPrice),
    };

    if (editingId) {
      const { error } = await supabase
        .from("services")
        .update(payload)
        .eq("id", editingId);

      if (error) {
        alert(error.message);
        return;
      }
    } else {
      const { error } = await supabase.from("services").insert([payload]);

      if (error) {
        alert(error.message);
        return;
      }
    }

    resetForm();
    await reloadServices();
  };

  const handleEdit = (service) => {
    setEditingId(service.id);
    setName(service.name);
    setDescription(service.description || "");
    setFixedPrice(service.fixed_price);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from("services").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setServices((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div>
      <Nav />
      <h1>Услуги</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Название услуги"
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
          <input
            value={fixedPrice}
            onChange={(e) => setFixedPrice(e.target.value)}
            placeholder="Стоимость"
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
            <th>Стоимость</th>
            <th>Действия</th>
          </tr>
        </thead>

        <tbody>
          {services.map((service) => (
            <tr key={service.id}>
              <td>{service.id}</td>
              <td>{service.name}</td>
              <td>{service.description}</td>
              <td>{service.fixed_price}</td>
              <td>
                <button type="button" onClick={() => handleEdit(service)}>
                  Изменить
                </button>{" "}
                <button type="button" onClick={() => handleDelete(service.id)}>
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
