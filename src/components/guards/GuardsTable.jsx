import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import { useState } from "react";
import { deleteGuard } from "@/services/guardService";
import ConfirmDialog from "@/components/common/ConfirmDialog";

export default function GuardsTable({ onEdit, filtered, setFeedback }) {
  const [deleteId, setDeleteId] = useState(null);
  const [open, setOpen] = useState(false);

  return (
    <Paper>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Nama</TableCell>
            <TableCell>No HP</TableCell>
            <TableCell align="center">Aksi</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {filtered.map((g) => (
            <TableRow key={g.id}>
              <TableCell>{g.name}</TableCell>
              <TableCell>{g.phone}</TableCell>
              <TableCell align="center">
                <IconButton color="primary" onClick={() => onEdit(g)}>
                  <Edit />
                </IconButton>

                <IconButton
                  color="error"
                  onClick={() => {
                    setDeleteId(g.id);
                    setOpen(true);
                  }}
                >
                  <Delete />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ConfirmDialog
        open={Boolean(open)}
        title={`Hapus Penjaga ${filtered.find((g) => g.id === deleteId)?.name}?`}
        description={`Data penjaga yang dihapus tidak akan bisa dikembalikan lagi.`}
        confirmText="Ya, Hapus"
        dangerNote="Pastikan data penjaga ini sudah benar-benar tidak diperlukan."
        onCancel={() => setOpen(false)}
        onConfirm={async () => {
          try {
            await deleteGuard(deleteId);

            setOpen(false);

            setFeedback({
              open: true,
              status: "success",
              title: "Berhasil menghapus penjaga",
              message: "Data penjaga berhasil dihapus dari sistem.",
            });
          } catch (error) {
            console.error("Gagal menghapus penjaga:", error);
            setFeedback({
              open: true,
              status: "error",
              title: "Gagal menghapus penjaga",
              message: "Terjadi kesalahan. Silakan coba lagi.",
            });
          }
        }}
      />
    </Paper>
  );
}
