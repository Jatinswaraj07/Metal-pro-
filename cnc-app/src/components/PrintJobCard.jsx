export default function PrintJobCard({ job, items, workshopName }) {
  if (!job) return null;
  return (
    <div className="print-sheet bg-white text-black p-6 max-w-[800px] mx-auto border-2 border-primary/40 font-sans">
      <div className="flex justify-between items-center border-b-2 border-primary pb-2 mb-3">
        <h1 className="text-lg font-extrabold uppercase tracking-wide">Job Card</h1>
        <span className="text-sm">Page No: {job.page_no || "-"}</span>
      </div>
      <h2 className="text-center text-xl font-bold text-primary-dark mb-4">{workshopName}</h2>

      <table className="w-full text-sm mb-4 border-collapse">
        <tbody>
          <Row l="Party Name" lv={job.party_name} r="Job Name" rv={job.job_name} />
          <Row l="Start Date" lv={job.start_date} r="End Date" rv={job.end_date} />
          <Row l="Start Time" lv={job.start_time} r="End Time" rv={job.end_time} />
          <Row l="Machine Name" lv={job.machine_name} r="Raw Material Size" rv={`${job.raw_material_size_x || "-"} x ${job.raw_material_size_y || "-"}`} />
          <Row l="Operator's Name" lv={job.operators_name} r="Final Material Size" rv={`${job.final_material_size_x || "-"} x ${job.final_material_size_y || "-"}`} />
          <Row l="Program No." lv={job.program_no} r="Material Wt." rv={job.material_wt} />
          <Row l="Status" lv={job.status} r="Run Time" rv={`${job.run_time_hours || 0}h ${job.run_time_minutes || 0}m`} />
          <Row l="Qty." lv={job.qty} r="Delivery Date" rv={job.delivery_date} />
        </tbody>
      </table>

      <div className="mb-4">
        <strong className="text-sm">Note: </strong>
        <span className="text-sm">{job.note || ""}</span>
      </div>

      {items?.length > 0 && (
        <table className="w-full text-sm border-collapse border border-gray-400 mb-4">
          <thead>
            <tr className="bg-sage">
              <th className="border border-gray-400 p-1 text-left">Sr</th>
              <th className="border border-gray-400 p-1 text-left">Operation</th>
              <th className="border border-gray-400 p-1 text-left">Description</th>
              <th className="border border-gray-400 p-1 text-left">Qty</th>
              <th className="border border-gray-400 p-1 text-left">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => (
              <tr key={it.id || idx}>
                <td className="border border-gray-400 p-1">{idx + 1}</td>
                <td className="border border-gray-400 p-1">{it.operation}</td>
                <td className="border border-gray-400 p-1">{it.description}</td>
                <td className="border border-gray-400 p-1">{it.qty}</td>
                <td className="border border-gray-400 p-1">{it.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {job.extra_fields?.length > 0 && (
        <table className="w-full text-sm border-collapse mb-4">
          <tbody>
            {job.extra_fields.map((f, idx) => (
              <tr key={idx}>
                <td className="py-0.5 font-semibold pr-2">{f.label}:</td>
                <td className="py-0.5">{f.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Row({ l, lv, r, rv }) {
  return (
    <tr className="border-b border-gray-300">
      <td className="py-1 pr-2 font-semibold w-1/4">{l}:</td>
      <td className="py-1 pr-4 w-1/4">{lv || "-"}</td>
      <td className="py-1 pr-2 font-semibold w-1/4">{r}:</td>
      <td className="py-1 w-1/4">{rv || "-"}</td>
    </tr>
  );
}
