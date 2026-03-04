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
  const { user, workspace, subscriptions } = useAuth(); console.log(workspace, subscriptions)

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

              <InfoItem label="ID Pengguna" value={user?.uid} />
              <InfoItem label="Nama" value={user?.displayName} />
              <InfoItem label="Email" value={user?.email} />
              <InfoItem
                label="Dibuat Pada"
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

              <InfoItem label="ID Ruang Kerja" value={workspace?.id} />
              <InfoItem label="Nama Ruang Kerja" value={workspace?.name} />
              <InfoItem label="ID Langganan" value={subscriptions?.id} />
              <InfoItem
                label="Masa Berlaku"
                value={subscriptions?.endDate? formatDate(subscriptions?.endDate) : "Selamanya"}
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
                label={`Plan: ${subscriptions?.planName}`}
                color="primary"
                variant="outlined"
                sx={{
                  cursor: "pointer",
                  "&:hover": { opacity: 0.8 },
                }}
              />

              <Chip
                label={`Status: ${subscriptions?.status}`}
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