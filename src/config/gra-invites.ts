export const GRA_SHEET_ID = "1ifAiyWXbpOm_fZn_TxHEMcKzgpFdTorfFxilWhiWBLo";
export const GRA_SHEET_GID = "2032433607";
export const GRA_SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${GRA_SHEET_ID}/gviz/tq?tqx=out:csv&gid=${GRA_SHEET_GID}&tq=select%20A%2CB`;

const parseCsvLine = (line: string) => {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += character;
    }
  }

  cells.push(cell.trim());
  return cells;
};

export const findGraInvitee = (csv: string, username: string) => {
  const target = username.trim().toLowerCase();
  const rows = csv.split(/\r?\n/).filter(Boolean).slice(1);
  const row = rows.map(parseCsvLine).find(([sheetUsername]) => sheetUsername?.toLowerCase() === target);
  return row?.[1] || null;
};
