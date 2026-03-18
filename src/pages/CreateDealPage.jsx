import { useMemo, useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function CreateDealPage() {
  const navigate = useNavigate();
  const { clients, services, discounts } = useLoaderData();

  const [clientId, setClientId] = useState("");
  const [dealDate, setDealDate] = useState("");
  const [description, setDescription] = useState("");
  const [commission, setCommission] = useState("");

  const [serviceItems, setServiceItems] = useState([
    { service_id: "", quantity: 1 },
  ]);

  const [discountItems, setDiscountItems] = useState([]);

  const totalAmount = useMemo(() => {
    return serviceItems.reduce((sum, item) => {
      const service = services.find((s) => s.id === Number(item.service_id));

      if (!service) {
        return sum;
      }

      return sum + Number(service.fixed_price) * Number(item.quantity);
    }, 0);
  }, [serviceItems, services]);

  const totalDiscount = useMemo(() => {
    return discountItems.reduce((sum, item) => {
      const discount = discounts.find((d) => d.id === Number(item.discount_id));

      if (!discount) {
        return sum;
      }

      if (discount.discount_type === "Процентная") {
        return sum + (totalAmount * Number(discount.discount_value)) / 100;
      }

      return sum + Number(discount.discount_value);
    }, 0);
  }, [discountItems, discounts, totalAmount]);

  const finalAmount = useMemo(() => {
    const value = totalAmount - totalDiscount;
    return value < 0 ? 0 : value;
  }, [totalAmount, totalDiscount]);

  const addServiceItem = () => {
    setServiceItems((prev) => [...prev, { service_id: "", quantity: 1 }]);
  };

  const changeServiceItem = (index, field, value) => {
    setServiceItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const removeServiceItem = (index) => {
    const next = serviceItems.filter((_, itemIndex) => itemIndex !== index);

    if (next.length === 0) {
      setServiceItems([{ service_id: "", quantity: 1 }]);
      return;
    }

    setServiceItems(next);
  };

  const addDiscountItem = () => {
    setDiscountItems((prev) => [...prev, { discount_id: "" }]);
  };

  const changeDiscountItem = (index, value) => {
    setDiscountItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, discount_id: value } : item,
      ),
    );
  };

  const removeDiscountItem = (index) => {
    setDiscountItems((prev) =>
      prev.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validServiceItems = serviceItems.filter((item) => item.service_id);

    if (!clientId) {
      alert("Выберите клиента");
      return;
    }

    if (!dealDate) {
      alert("Выберите дату");
      return;
    }

    if (validServiceItems.length === 0) {
      alert("Добавьте хотя бы одну услугу");
      return;
    }

    const { data: dealData, error: dealError } = await supabase
      .from("deals")
      .insert([
        {
          client_id: Number(clientId),
          deal_date: dealDate,
          description,
          total_amount: totalAmount,
          total_discount: totalDiscount,
          final_amount: finalAmount,
          commission: Number(commission || 0),
        },
      ])
      .select()
      .single();

    if (dealError) {
      alert(dealError.message);
      return;
    }

    const dealServices = validServiceItems.map((item) => {
      const service = services.find((s) => s.id === Number(item.service_id));
      const lineAmount = Number(service.fixed_price) * Number(item.quantity);

      return {
        deal_id: dealData.id,
        service_id: Number(item.service_id),
        price_at_deal: Number(service.fixed_price),
        quantity: Number(item.quantity),
        line_amount: lineAmount,
      };
    });

    if (dealServices.length > 0) {
      const { error } = await supabase
        .from("deal_services")
        .insert(dealServices);

      if (error) {
        alert(error.message);
        return;
      }
    }

    const validDiscountItems = discountItems.filter((item) => item.discount_id);

    const dealDiscounts = validDiscountItems.map((item) => {
      const discount = discounts.find((d) => d.id === Number(item.discount_id));

      const appliedAmount =
        discount.discount_type === "Процентная"
          ? (totalAmount * Number(discount.discount_value)) / 100
          : Number(discount.discount_value);

      return {
        deal_id: dealData.id,
        discount_id: Number(item.discount_id),
        applied_amount: appliedAmount,
      };
    });

    if (dealDiscounts.length > 0) {
      const { error } = await supabase
        .from("deal_discounts")
        .insert(dealDiscounts);

      if (error) {
        alert(error.message);
        return;
      }
    }

    navigate("/deals");
  };

  return (
    <div>
      <button type="button" onClick={() => navigate("/deals")}>
        Вернуться к сделкам
      </button>

      <h1>Создание сделки</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            required
          >
            <option value="">Выберите клиента</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <input
            type="date"
            value={dealDate}
            onChange={(e) => setDealDate(e.target.value)}
            required
          />
        </div>

        <div>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Описание сделки"
          />
        </div>

        <div>
          <input
            type="number"
            step="0.01"
            value={commission}
            onChange={(e) => setCommission(e.target.value)}
            placeholder="Комиссионные"
          />
        </div>

        <h3>Услуги</h3>

        {serviceItems.map((item, index) => (
          <div key={index}>
            <select
              value={item.service_id}
              onChange={(e) =>
                changeServiceItem(index, "service_id", e.target.value)
              }
            >
              <option value="">Выберите услугу</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} ({service.fixed_price})
                </option>
              ))}
            </select>{" "}
            <input
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) =>
                changeServiceItem(index, "quantity", e.target.value)
              }
              required
            />{" "}
            <button type="button" onClick={() => removeServiceItem(index)}>
              Удалить
            </button>
          </div>
        ))}

        <button type="button" onClick={addServiceItem}>
          Добавить услугу
        </button>

        <h3>Скидки</h3>

        {discountItems.map((item, index) => (
          <div key={index}>
            <select
              value={item.discount_id}
              onChange={(e) => changeDiscountItem(index, e.target.value)}
            >
              <option value="">Выберите скидку</option>
              {discounts.map((discount) => (
                <option key={discount.id} value={discount.id}>
                  {discount.name} ({discount.discount_type} -{" "}
                  {discount.discount_value})
                </option>
              ))}
            </select>{" "}
            <button type="button" onClick={() => removeDiscountItem(index)}>
              Удалить
            </button>
          </div>
        ))}

        <button type="button" onClick={addDiscountItem}>
          Добавить скидку
        </button>

        <h3>Итоги</h3>
        <p>Общая сумма: {totalAmount.toFixed(2)}</p>
        <p>Общая скидка: {totalDiscount.toFixed(2)}</p>
        <p>Итоговая сумма: {finalAmount.toFixed(2)}</p>

        <button type="submit">Сохранить сделку</button>
      </form>
    </div>
  );
}
