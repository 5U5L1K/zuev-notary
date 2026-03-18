import { useState } from "react";
import { useLoaderData } from "react-router-dom";
import Nav from "../components/Nav";
import { supabase } from "../supabaseClient";

export default function ClientsPage() {
  const { clients: initialClients } = useLoaderData();

  const [clients, setClients] = useState(initialClients);
  const [name, setName] = useState("");
  const [activityType, setActivityType] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setName("");
    setActivityType("");
    setAddress("");
    setPhone("");
    setEditingId(null);
  };

  const reloadClients = async () => {
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .order("id", { ascending: true });

    if (!error) {
      setClients(data || []);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name,
      activity_type: activityType,
      address,
      phone,
    };

    if (editingId) {
      const { error } = await supabase
        .from("clients")
        .update(payload)
        .eq("id", editingId);

      if (error) {
        alert(error.message);
        return;
      }
    } else {
      const { error } = await supabase.from("clients").insert([payload]);

      if (error) {
        alert(error.message);
        return;
      }
    }

    resetForm();
    await reloadClients();
  };

  const handleEdit = (client) => {
    setEditingId(client.id);
    setName(client.name);
    setActivityType(client.activity_type);
    setAddress(client.address);
    setPhone(client.phone);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from("clients").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setClients((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div>
      <Nav />
      <h1>Клиенты</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Название"
            required
          />
        </div>
        <div>
          <input
            value={activityType}
            onChange={(e) => setActivityType(e.target.value)}
            placeholder="Вид деятельности"
            required
          />
        </div>
        <div>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Адрес"
            required
          />
        </div>
        <div>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Телефон"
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
            <th>Вид деятельности</th>
            <th>Адрес</th>
            <th>Телефон</th>
            <th>Действия</th>
          </tr>
        </thead>

        <tbody>
          {clients.map((client) => (
            <tr key={client.id}>
              <td>{client.id}</td>
              <td>{client.name}</td>
              <td>{client.activity_type}</td>
              <td>{client.address}</td>
              <td>{client.phone}</td>
              <td>
                <button type="button" onClick={() => handleEdit(client)}>
                  Изменить
                </button>{" "}
                <button type="button" onClick={() => handleDelete(client.id)}>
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
