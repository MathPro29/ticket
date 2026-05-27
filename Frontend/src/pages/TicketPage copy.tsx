import { useEffect, useState } from "react";
import { getTickets } from "../api/ticketApi";
import type { Ticket } from "../types/ticket";

type TicketResponse = {
  data?: Ticket[];
};

const getDisplayValue = (
  value: string | { categoryName?: string; priorityName?: string; statusName?: string } | null | undefined,
) => {
  if (!value) {
    return "-";
  }

  if (typeof value === "string") {
    return value;
  }

  return value.categoryName ?? value.priorityName ?? value.statusName ?? "-";
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTickets = async () => {
    try {
      const res = (await getTickets()) as Ticket[] | TicketResponse | null;
      const ticketList = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
          ? res.data
          : [];

      setTickets(ticketList);
      setError("");
    } catch (error) {
      console.error("Fetch tickets failed:", error);
      setTickets([]);
      setError("Unable to load ticket data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  if (loading) {
    return <h1>Loading...</h1>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Tickets</h1>

      {error ? <p className="mt-4 text-red-600">{error}</p> : null}

      {tickets.map((ticket) => (
        <div
          key={ticket.id}
          className="border border-gray-300 p-4 mb-4 rounded-lg shadow-sm"
        >
          <h3 className="text-lg font-bold mb-2">{ticket.subject}</h3>
          <p className="text-sm text-gray-700 mb-1">
            Ticket Number: {ticket.ticketNumber || "-"}
          </p>
          <p className="text-sm text-gray-700 mb-1">{ticket.description}</p>
          <p className="text-sm text-gray-700 mb-1">
            Category: {getDisplayValue(ticket.category)}
          </p>
          <p className="text-sm text-gray-700 mb-1">
            Priority: {getDisplayValue(ticket.priority)}
          </p>
          <p className="text-sm text-gray-700 mb-1">
            Status: {getDisplayValue(ticket.status)}
          </p>
          <p className="text-sm text-gray-700 mb-1">
            Closed Reason: {ticket.closedReason || "-"}
          </p>
        </div>
      ))}
    </div>
  );
}
