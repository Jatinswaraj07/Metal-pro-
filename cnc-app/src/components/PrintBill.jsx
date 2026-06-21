export default function PrintBill({ bill, items, photos, workshopName }) {
  if (!bill) return null;
  return (
    <div className="print-sheet bg-white text-black p-6 max-w-[800px] mx-auto border-2 border-primary/40 font-sans">
      <div className="flex justify-between items-center border-b-2 border-primary pb-2 mb-3">
        <h1 className="text-lg font-extrabold uppercase tracking-wide">Invoice / Bill</h1>
        <span className="text-sm">Bill No: {bill.bill_no || "-"}</span>
      </div>
      <h2 className="text-center text-xl font-bold text-primary-dark mb-4">{workshopName}</h2>

      <table className="w-full text-sm mb-4">
        <tbody>
          <tr>
            <td className="py-0.5 font-semibold pr-2">Date:</td>
            <td className="py-0.5 pr-4">{bill.bill_date}</td>
            <td className="py-0.5 font-semibold pr-2">GSTIN:</td>
            <td className="py-0.5">{bill.party_gstin || "-"}</td>
          </tr>
          <tr>
            <td className="py-0.5 font-semibold pr-2">Party:</td>
            <td className="py-0.5" colSpan={3}>{bill.party_name}</td>
          </tr>
          <tr>
            <td className="py-0.5 font-semibold pr-2">Address:</td>
            <td className="py-0.5" colSpan={3}>{bill.party_address}</td>
          </tr>
        </tbody>
      </table>

      <table className="w-full text-sm border-collapse border border-gray-400 mb-4">
        <thead>
          <tr className="bg-sage">
            <th className="border border-gray-400 p-1 text-left">Description</th>
            <th className="border border-gray-400 p-1 text-right">Qty</th>
            <th className="border border-gray-400 p-1 text-right">Rate</th>
            <th className="border border-gray-400 p-1 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items?.map((it, idx) => (
            <tr key={it.id || idx}>
              <td className="border border-gray-400 p-1">{it.description}</td>
              <td className="border border-gray-400 p-1 text-right">{it.qty}</td>
              <td className="border border-gray-400 p-1 text-right">{Number(it.rate).toFixed(2)}</td>
              <td className="border border-gray-400 p-1 text-right">{Number(it.amount).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="w-full text-sm mb-4">
        <tbody>
          <tr><td className="py-0.5 text-right pr-4">Subtotal:</td><td className="py-0.5 text-right w-24">₹{Number(bill.subtotal || 0).toFixed(2)}</td></tr>
          <tr><td className="py-0.5 text-right pr-4">Tax ({bill.tax_percent || 0}%):</td><td className="py-0.5 text-right">₹{Number(bill.tax_amount || 0).toFixed(2)}</td></tr>
          <tr><td className="py-0.5 text-right pr-4">Discount:</td><td className="py-0.5 text-right">-₹{Number(bill.discount || 0).toFixed(2)}</td></tr>
          <tr className="border-t border-gray-400"><td className="py-1 text-right pr-4 font-bold">Total:</td><td className="py-1 text-right font-bold">₹{Number(bill.total || 0).toFixed(2)}</td></tr>
        </tbody>
      </table>

      {bill.notes && (
        <div className="mb-4 text-sm"><strong>Notes: </strong>{bill.notes}</div>
      )}

      {bill.extra_fields?.length > 0 && (
        <table className="w-full text-sm mb-4">
          <tbody>
            {bill.extra_fields.map((f, idx) => (
              <tr key={idx}>
                <td className="py-0.5 font-semibold pr-2">{f.label}:</td>
                <td className="py-0.5">{f.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {photos?.length > 0 && (
        <div>
          <div className="text-sm font-semibold mb-2">Finished Product Photos:</div>
          <div className="grid grid-cols-5 gap-2">
            {photos.map((p, idx) => (
              <img key={idx} src={p.url} alt="" className="w-full aspect-square object-cover border border-gray-300" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
