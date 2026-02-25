import React from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";

import { generateWhatsAppLink } from "@/utils/whatsapp";

const PRICING_PLANS = [
  {
    name: "Free",
    price: "Rp 0",
    description: "Cocok untuk usaha kecil yang baru mulai",
    features: [
      "Max 10 produk",
      "Max 50 transaksi per bulan",
      "Laporan basic",
    ],
    highlight: false,
  },
  {
    name: "Pro",
    price: "Rp 49.000 / bulan",
    description: "Untuk bisnis yang sedang berkembang",
    features: [
      "Produk unlimited",
      "Transaksi unlimited",
      "Export laporan (PDF/Excel)",
      "Analisis grafik",
    ],
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Rp 99.000 / bulan",
    description: "Untuk perusahaan skala besar",
    features: [
      "Semua fitur Pro",
      "Multi user",
      "Custom request",
      "Support prioritas",
    ],
    highlight: false,
  },
];

const PricingPage = () => {
  const handleSelectPlan = (planName) => {
    const url = generateWhatsAppLink(planName);
    window.open(url, "_blank");
  };

  return (
    <Box py={8}>
      <Container maxWidth="lg">
        <Typography variant="h4" align="center" fontWeight="bold" gutterBottom>
          Pilih Paket yang Sesuai dengan Bisnis Kamu
        </Typography>

        <Typography variant="subtitle1" align="center" mb={5}>
          Mulai gratis, upgrade kapan saja sesuai kebutuhanmu
        </Typography>

        <Grid container spacing={4}>
          {PRICING_PLANS.map((plan) => (
            <Grid item xs={12} md={4} key={plan.name}>
              <Card
                sx={{
                  height: "100%",
                  border: plan.highlight
                    ? "2px solid #1976d2"
                    : "1px solid #e0e0e0",
                  boxShadow: plan.highlight ? 6 : 2,
                  transform: plan.highlight ? "scale(1.05)" : "scale(1)",
                }}
              >
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {plan.name}
                  </Typography>

                  <Typography variant="h4" fontWeight="bold" gutterBottom>
                    {plan.price}
                  </Typography>

                  <Typography variant="body2" mb={2}>
                    {plan.description}
                  </Typography>

                  <List>
                    {plan.features.map((feature, i) => (
                      <ListItem key={i} disablePadding>
                        <ListItemText primary={`✔ ${feature}`} />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>

                <CardActions>
                  <Button
                    fullWidth
                    variant={plan.highlight ? "contained" : "outlined"}
                    onClick={() => handleSelectPlan(plan.name)}
                  >
                    Pilih Paket
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default PricingPage;