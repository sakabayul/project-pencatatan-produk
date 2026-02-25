import {
  Avatar,
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
} from "@mui/material"
import { useAuth } from "@/app/hooks"

export default function AccountPage() {
  const { user, workspace } = useAuth()

  if (!user) return null

  return (
    <Box p={3}>
      {/* HEADER */}
      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <Avatar
          src={user.photoURL}
          alt={user.displayName}
          sx={{ width: 64, height: 64 }}
        />
        <Box>
          <Typography variant="h6" fontWeight={600}>
            {user.displayName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user.email}
          </Typography>
        </Box>
      </Box>

      <Box
        display="flex"
        flexDirection="column"
        gap={2}
      >
        {/* =========================
            ROW ATAS: USER + WORKSPACE
        ========================== */}
        <Box
          display="flex"
          flexDirection={{ xs: "column", md: "row" }}
          gap={2}
        >
          {/* USER INFO */}
          <Card sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Informasi Pengguna
              </Typography>

              <InfoItem label="User ID" value={user?.uid} />
              <InfoItem label="Email" value={user?.email} />
              <InfoItem label="Nama" value={user?.displayName} />
              <InfoItem
                label="Tanggal Bergabung"
                value={formatDate(user?.createdAt)}
              />
            </CardContent>
          </Card>

          {/* WORKSPACE */}
          <Card sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Workspace
              </Typography>

              <InfoItem label="Nama Workspace" value={workspace?.name} />
              <InfoItem label="Workspace ID" value={workspace?.id} />
              <InfoItem label="Owner ID" value={workspace?.ownerId} />
              <InfoItem
                label="Dibuat Pada"
                value={formatDate(workspace?.createdAt)}
              />
            </CardContent>
          </Card>
        </Box>

        {/* =========================
            ROW BAWAH: PLAN & STATUS
        ========================== */}
        <Card>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={600} mb={2}>
              Plan & Status
            </Typography>

            <Box display="flex" gap={2} flexWrap="wrap">
              <Chip
                label={`Plan: ${workspace?.plan}`}
                color="primary"
                variant="outlined"
                sx={{
                  cursor: "pointer",
                  "&:hover": { opacity: 0.8 },
                }}
              />

              <Chip
                label={`Status: ${workspace?.status}`}
                color={
                  workspace?.status === "active" ? "success" : "default"
                }
                sx={{
                  cursor: "pointer",
                  "&:hover": { opacity: 0.8 },
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}

/* =========================
   COMPONENT KECILAN
========================= */
function InfoItem({ label, value }) {
  return (
    <Box mb={1.5}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={500}>
        {value || "-"}
      </Typography>
    </Box>
  )
}

function formatDate(timestamp) {
  if (!timestamp) return "-"
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
}