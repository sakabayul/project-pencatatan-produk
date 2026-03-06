import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Divider,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import StarIcon from "@mui/icons-material/Star";

import { useEffect, useState } from "react";
import { useAuth } from "@/app/hooks";
import AnimatedLoading from "@/components/common/AnimatedLoading";
import { generateWhatsAppLink } from "@/utils/whatsapp";
import { getPlans } from "@/services/saasService";
import { formatFeatureName } from "@/utils/helper";

const PricingPage = () => {
  const { user, subscriptions } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.workspaceId) return;

    const fetchPlans = async () => {
      try {
        const data = await getPlans();
        setPlans(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, [user?.workspaceId]);

  const formatLimit = (value) => {
    if (value === -1) return "Unlimited";
    return value;
  };

  const handleSelectPlan = (planName, subscriptions, user) => {
    const url = generateWhatsAppLink(planName, subscriptions, user);
    window.open(url, "_blank");
  };

  const sortedPlans = [...plans].sort(
    (a, b) => a.createdAt.toDate() - b.createdAt.toDate()
  );

  if (loading) return <AnimatedLoading text="Menyiapkan Paket..." />;

  return (
    <Box py={8} px={2}>
      {/* HEADER */}
      <Box textAlign="center" mb={6}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Pilih Paket yang Sesuai
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Mulai gratis, upgrade kapan saja sesuai kebutuhan bisnis kamu
        </Typography>
      </Box>

      {/* FLEX CONTAINER */}
      <Box
        display="flex"
        flexWrap="wrap"
        justifyContent="center"
        gap={4}
      >
        {sortedPlans.map((plan) => (
          <Box
            key={plan.name}
            sx={{
              width: "100%",
              flex: "1 1 400px",
            }}
          >
            <Card
              sx={{
                height: "100%",
                borderRadius: 4,
                boxShadow: plan.isPopular ? 6 : 2,
                border: plan.isPopular
                  ? "2px solid #1976d2"
                  : "1px solid #eee",
                display: "flex",
                flexDirection: "column",
                p: 2,
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                {/* PLAN TITLE */}
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                  mb={1}
                >
                  <Typography variant="h6" fontWeight="bold">
                    {plan.name}
                  </Typography>

                  {plan.isPopular && (
                    <StarIcon color="primary" />
                  )}
                </Box>

                {/* PRICE */}
                <Box mb={2}>
                  {plan.price.monthly === 0 ? (
                    <Typography
                      variant="h4"
                      fontWeight="bold"
                      color="success.main"
                    >
                      Gratis
                    </Typography>
                  ) : (
                    <>
                      <Box display="flex" alignItems="baseline" gap={1}>
                        <Typography variant="h4" fontWeight="bold">
                          Rp {plan.price.monthly.toLocaleString()}
                        </Typography>

                        <Typography
                          variant="h5"
                          color="text.secondary"
                        >
                          /Bulan
                        </Typography>
                      </Box>

                      {plan.price.yearly && (
                        <Typography
                          variant="h7"
                          color="text.secondary"
                          sx={{ mt: 0.5 }}
                        >
                          atau Rp {plan.price.yearly.toLocaleString()}/tahun
                        </Typography>
                      )}
                    </>
                  )}
                </Box>

                <Typography variant="body2" color="text.secondary" mb={2}>
                  {plan.description}
                </Typography>

                <Divider sx={{ mb: 2 }} />

                {/* LIMITS */}
                <Typography fontWeight="bold" mb={1}>
                  Limit:
                </Typography>

                <Box display="flex" flexDirection="column" gap={0.5}>
                  <Typography variant="body2">
                    Produk: {formatLimit(plan.limits.maxProducts) === "Unlimited"?
                    formatLimit(plan.limits.maxProducts) :
                    formatLimit(plan.limits.maxProducts) + " Max"}
                  </Typography>
                  <Typography variant="body2">
                    Transaksi: {formatLimit(plan.limits.maxTransactions) === "Unlimited"?
                    formatLimit(plan.limits.maxTransactions) :
                    formatLimit(plan.limits.maxTransactions) + "x/Bulan"}
                  </Typography>
                  <Typography variant="body2">
                    User: {formatLimit(plan.limits.maxUsers) === "Unlimited"?
                    formatLimit(plan.limits.maxUsers) :
                    formatLimit(plan.limits.maxUsers) + " Max"}
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* FEATURES */}
                <Typography fontWeight="bold" mb={1}>
                  Fitur:
                </Typography>

                <Box display="flex" flexDirection="column" gap={1}>
                  {Object.entries(plan.features)
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([featureName, enabled]) => (
                      <Box
                        key={featureName}
                        display="flex"
                        alignItems="center"
                        gap={1}
                      >
                        {enabled ? (
                          <CheckCircleIcon
                            fontSize="small"
                            color="success"
                          />
                        ) : (
                          <CancelIcon
                            fontSize="small"
                            color="disabled"
                          />
                        )}
                        <Typography
                          variant="body2"
                          color={
                            enabled
                              ? "text.primary"
                              : "text.disabled"
                          }
                        >
                          {formatFeatureName(featureName)}
                        </Typography>
                      </Box>
                    )
                  )}
                </Box>
              </CardContent>

              {/* BUTTON */}
              <CardActions>
                <Button
                  fullWidth
                  variant={
                    plan.isPopular ? "contained" : "outlined"
                  }
                  size="large"
                  onClick={() => handleSelectPlan(plan.name)}
                  disabled={subscriptions.planName === plan.name}
                >
                  {subscriptions.planName === plan.name? "Aktif" : "Pilih Paket"}
                </Button>
              </CardActions>
            </Card>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default PricingPage;