import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "./contexts/Auth/AuthProvider";
import { TrainingProvider } from "./contexts/Training/TrainingProvider";
import { ExercisesProvider } from "./contexts/Exercises/ExercisesProvider";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <AuthProvider>
      <ExercisesProvider>
        <TrainingProvider>
          <HelmetProvider>
            <AppRoutes />
          </HelmetProvider>
        </TrainingProvider>
      </ExercisesProvider>
    </AuthProvider>
  );
}

export default App;
