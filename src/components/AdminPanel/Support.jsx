import { useState } from "react";
import Layout from "./Layouts/Sidebar";

export default function TicketsPage() {
  const [openModal, setOpenModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);

  const openMessageModal = (id) => {
    setSelectedId(id);
    setOpenModal(true);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.size > 5 * 1024 * 1024) {
      alert("File size must not exceed 5MB.");
      e.target.value = "";
      return;
    }
    setFile(selectedFile);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Ticket ID:", selectedId);
    console.log("Message:", message);
    console.log("File:", file);
    setOpenModal(false);
  };

  const openTickets = [
    {
      id: 1,
      name: "Manu matta",
      email: "lalit@yagroup.org",
      type: "transaction",
      issue: "cdcddddcdcdddddddddd",
      proof:
        "https://client.yagc.io/storage/proof/PzT0up90noiXuB9QyV4tiHBHRvH2hulvnyZzJGB2.png",
      desc: "xxxedexded",
    },
    {
      id: 2,
      name: "Amal",
      email: "amalraj.m+345@blockchainappfactory.com",
      type: "other",
      issue: "Test",
      proof:
        "https://client.yagc.io/storage/proof/KXvQZ84YzwAQMcxknLKcQ0hJFREGw19rkA3Srfqh.jpg",
      desc: "Test",
    },
  ];

  const closedTickets = [
    {
      id: 1,
      name: "Manu matta",
      email: "lalit@yagroup.org",
      type: "transaction",
      issue: "cdcddddcdcdddddddddd",
      proof:
        "https://client.yagc.io/storage/proof/PzT0up90noiXuB9QyV4tiHBHRvH2hulvnyZzJGB2.png",
      desc: "xxxedexded",
    },
    {
      id: 2,
      name: "Amal",
      email: "amalraj.m+345@blockchainappfactory.com",
      type: "other",
      issue: "Test",
      proof:
        "https://client.yagc.io/storage/proof/KXvQZ84YzwAQMcxknLKcQ0hJFREGw19rkA3Srfqh.jpg",
      desc: "Test",
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Open Tickets */}
        <div>
          <h2 className="text-xl font-semibold text-white dark:text-white mb-4">
            Open Tickets
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 dark:border-gray-700 text-sm">
              <thead className="bg-[#041011] text-white dark:text-white">
                <tr>
                  <th className="border px-3 py-2">S.No</th>
                  <th className="border px-3 py-2">User Name</th>
                  <th className="border px-3 py-2">Email</th>
                  <th className="border px-3 py-2">Issue Type</th>
                  <th className="border px-3 py-2">Issue</th>
                  <th className="border px-3 py-2">Proof</th>
                  <th className="border px-3 py-2">Description</th>
                  <th className="border px-3 py-2">Response</th>
                </tr>
              </thead>
              <tbody>
                {openTickets.map((ticket, i) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-gray-50 dark:hover:bg-[#041011]/80"
                  >
                    <td className="border px-3 py-2">{i + 1}</td>
                    <td className="border px-3 py-2">{ticket.name}</td>
                    <td className="border px-3 py-2">{ticket.email}</td>
                    <td className="border px-3 py-2">{ticket.type}</td>
                    <td className="border px-3 py-2">{ticket.issue}</td>
                    <td className="border px-3 py-2">
                      <a
                        href={ticket.proof}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-500"
                      >
                        <img
                          src={ticket.proof}
                          alt="proof"
                          className="h-12 w-12 object-cover rounded"
                        />
                      </a>
                    </td>
                    <td className="border px-3 py-2">{ticket.desc}</td>
                    <td className="border px-3 py-2">
                      <button
                        onClick={() => openMessageModal(ticket.id)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                      >
                        Message
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Closed Tickets */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Closed Tickets
          </h2>
          {closedTickets.length === 0 ? (
            <div className="text-center py-10 text-white">
              <img
                src="https://cdn.lordicon.com/msoeawqm.gif"
                alt="No result"
                className="mx-auto w-20 h-20"
              />
              <h5 className="mt-2">Sorry! No Result Found Yet</h5>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-200 dark:border-gray-700 text-sm">
                <thead className="bg-[#041011] text-white dark:text-white">
                  <tr>
                    <th className="border px-3 py-2">S.No</th>
                    <th className="border px-3 py-2">User Name</th>
                    <th className="border px-3 py-2">Email</th>
                    <th className="border px-3 py-2">Issue Type</th>
                    <th className="border px-3 py-2">Issue</th>
                    <th className="border px-3 py-2">Proof</th>
                    <th className="border px-3 py-2">Description</th>
                    <th className="border px-3 py-2">Response</th>
                  </tr>
                </thead>
                <tbody>
                  {closedTickets.map((ticket, i) => (
                    <tr
                      key={ticket.id}
                      className="hover:bg-gray-50 dark:hover:bg-[#041011]/80"
                    >
                      <td className="border px-3 py-2">{i + 1}</td>
                      <td className="border px-3 py-2">{ticket.name}</td>
                      <td className="border px-3 py-2">{ticket.email}</td>
                      <td className="border px-3 py-2">{ticket.type}</td>
                      <td className="border px-3 py-2">{ticket.issue}</td>
                      <td className="border px-3 py-2">
                        <a
                          href={ticket.proof}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-500"
                        >
                          <img
                            src={ticket.proof}
                            alt="proof"
                            className="h-12 w-12 object-cover rounded"
                          />
                        </a>
                      </td>
                      <td className="border px-3 py-2">{ticket.desc}</td>
                      <td className="border px-3 py-2">
                        <button
                          onClick={() => openMessageModal(ticket.id)}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                        >
                          Message
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal */}
        {openModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-[#041011] rounded-lg shadow-lg w-full max-w-md p-6 border border-gray-200 dark:border-white/10">
              <h3 className="text-lg font-semibold text-white dark:text-white mb-4">
                Respond to Ticket #{selectedId}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <textarea
                  className="w-full border rounded-md px-3 py-2 bg-[#040203] dark:bg-gray-800 dark:text-white text-white"
                  rows="4"
                  placeholder="Type your message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />

                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="w-full text-sm text-white dark:text-white"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenModal(false)}
                    className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded"
                  >
                    Save changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </  div>
    </Layout>
  );
}
