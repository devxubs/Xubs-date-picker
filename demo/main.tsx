import React from "react";
import { createRoot } from "react-dom/client";
import {
  Box,
  CssBaseline,
  FormControlLabel,
  Stack,
  Switch,
  ThemeProvider,
  Typography,
  createTheme,
} from "@mui/material";
import { XubsDatePicker, type DateRangeValue } from "xubs-date-picker";
import "xubs-date-picker/styles.css";

function App() {
  const [dark, setDark] = React.useState(false);
  const [range, setRange] = React.useState<DateRangeValue>([null, null]);
  const [single, setSingle] = React.useState<DateRangeValue>([new Date(), new Date()]);
  const [month, setMonth] = React.useState<DateRangeValue>([null, null]);
  const [bounded, setBounded] = React.useState<DateRangeValue>([null, null]);

  const theme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode: dark ? "dark" : "light",
          primary: { main: "#00A76F" },
        },
        shape: { borderRadius: 12 },
      }),
    [dark],
  );

  const minDate = new Date();
  minDate.setDate(minDate.getDate() - 30);
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ maxWidth: 560, mx: "auto", p: 3 }}>
        <Stack spacing={3}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h5">xubs-date-picker</Typography>
            <FormControlLabel
              control={<Switch checked={dark} onChange={(e) => setDark(e.target.checked)} />}
              label="Dark"
            />
          </Stack>

          <Box>
            <Typography variant="subtitle2" gutterBottom>Range (presets + drag selection)</Typography>
            <XubsDatePicker size="small" title="Select date range" value={range} onChange={setRange} showCancel />
            <Typography variant="caption">{JSON.stringify(range)}</Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" gutterBottom>Single</Typography>
            <XubsDatePicker mode="single" size="small" value={single} onChange={setSingle} />
          </Box>

          <Box>
            <Typography variant="subtitle2" gutterBottom>Month / year</Typography>
            <XubsDatePicker mode="month-year" size="small" title="Select Month" value={month} onChange={setMonth} />
          </Box>

          <Box>
            <Typography variant="subtitle2" gutterBottom>Min / max (±30 days)</Typography>
            <XubsDatePicker size="small" title="Bounded range" value={bounded} onChange={setBounded} minDate={minDate} maxDate={maxDate} />
          </Box>

          <Box>
            <Typography variant="subtitle2" gutterBottom>Disabled</Typography>
            <XubsDatePicker size="small" title="Disabled" disabled value={[null, null]} />
          </Box>
        </Stack>
      </Box>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
