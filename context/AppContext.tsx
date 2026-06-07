import { SAMPLE_LISTINGS, type LandListing } from "@/constants/data";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
export type { LandListing };

export type ConstructionStage = {
  key: string;
  label: string;
  done: boolean;
  tasks: { id: string; label: string; done: boolean }[];
};

export type ConstructionPlan = {
  id: string;
  name: string;
  plotSize: number;
  floors: number;
  materials: Record<string, string>;
  totalCost: number;
  createdAt: number;
};

export type ProjectExpense = {
  id: string;
  label: string;
  amount: number;
  date: number;
  category: string;
  note?: string;
};

export type ConstructionProject = {
  id: string;
  name: string;
  planId?: string;
  estimatedCost: number;
  spentCost: number;
  startDate: number;
  stages: ConstructionStage[];
  expenses: ProjectExpense[];
};

type AppContextType = {
  listings: LandListing[];
  savedIds: string[];
  plans: ConstructionPlan[];
  projects: ConstructionProject[];
  user: { name: string; phone: string; city: string } | null;
  toggleSave: (id: string) => void;
  addListing: (listing: LandListing) => void;
  addPlan: (plan: ConstructionPlan) => void;
  deletePlan: (id: string) => void;
  addProject: (project: ConstructionProject) => void;
  deleteProject: (projectId: string) => void;
  updateProject: (project: ConstructionProject) => void;
  addExpense: (projectId: string, expense: ProjectExpense) => void;
  deleteExpense: (projectId: string, expenseId: string) => void;
  updateExpense: (
    projectId: string,
    expenseId: string,
    expense: ProjectExpense,
  ) => void;
  setUser: (u: { name: string; phone: string; city: string }) => void;
  deleteListing: (id: string) => void;
  markListingSold: (id: string) => void;
  updateListing: (listing: LandListing) => void;
  logout: () => void;
};

const AppContext = createContext<AppContextType | null>(null);

const DEFAULT_STAGES: ConstructionStage[] = [
  {
    key: "foundation",
    label: "Foundation",
    done: false,
    tasks: [
      { id: "f1", label: "Site clearing & excavation", done: false },
      { id: "f2", label: "Footings poured", done: false },
      { id: "f3", label: "Foundation walls", done: false },
      { id: "f4", label: "Waterproofing applied", done: false },
    ],
  },
  {
    key: "structure",
    label: "Structure",
    done: false,
    tasks: [
      { id: "s1", label: "Columns & beams erected", done: false },
      { id: "s2", label: "Floor slabs poured", done: false },
      { id: "s3", label: "External walls built", done: false },
      { id: "s4", label: "Internal walls built", done: false },
    ],
  },
  {
    key: "roofing",
    label: "Roofing",
    done: false,
    tasks: [
      { id: "r1", label: "Roof framework installed", done: false },
      { id: "r2", label: "Roof covering applied", done: false },
      { id: "r3", label: "Gutters & drainage", done: false },
    ],
  },
  {
    key: "finishing",
    label: "Finishing",
    done: false,
    tasks: [
      { id: "fin1", label: "Plastering complete", done: false },
      { id: "fin2", label: "Flooring installed", done: false },
      { id: "fin3", label: "Electrical wiring done", done: false },
      { id: "fin4", label: "Plumbing complete", done: false },
      { id: "fin5", label: "Painting done", done: false },
    ],
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<LandListing[]>(SAMPLE_LISTINGS);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [plans, setPlans] = useState<ConstructionPlan[]>([]);
  const [projects, setProjects] = useState<ConstructionProject[]>([]);
  const [user, setUserState] = useState<{
    name: string;
    phone: string;
    city: string;
  } | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, p, pr, u] = await Promise.all([
          AsyncStorage.getItem("savedIds"),
          AsyncStorage.getItem("plans"),
          AsyncStorage.getItem("projects"),
          AsyncStorage.getItem("user"),
        ]);
        if (s) setSavedIds(JSON.parse(s));
        if (p) setPlans(JSON.parse(p));
        if (pr) setProjects(JSON.parse(pr));
        if (u) setUserState(JSON.parse(u));
      } catch {}
    };
    load();
  }, []);

  const toggleSave = useCallback(
    async (id: string) => {
      const next = savedIds.includes(id)
        ? savedIds.filter((x) => x !== id)
        : [...savedIds, id];
      setSavedIds(next);
      await AsyncStorage.setItem("savedIds", JSON.stringify(next));
    },
    [savedIds],
  );

  const addListing = useCallback((listing: LandListing) => {
    setListings((prev) => [listing, ...prev]);
  }, []);

  const addPlan = useCallback(async (plan: ConstructionPlan) => {
    setPlans((prev) => {
      const next = [plan, ...prev];
      AsyncStorage.setItem("plans", JSON.stringify(next));
      return next;
    });
  }, []);

  const deletePlan = useCallback(async (id: string) => {
    setPlans((prev) => {
      const next = prev.filter((plan) => plan.id !== id);

      AsyncStorage.setItem("plans", JSON.stringify(next));

      return next;
    });
  }, []);

  const addProject = useCallback(async (project: ConstructionProject) => {
    const full: ConstructionProject = {
      ...project,
      expenses: [],
      stages: DEFAULT_STAGES.map((s) => ({
        ...s,
        tasks: s.tasks.map((t) => ({ ...t })),
      })),
    };
    setProjects((prev) => {
      const next = [full, ...prev];
      AsyncStorage.setItem("projects", JSON.stringify(next));
      return next;
    });
  }, []);

  const updateProject = useCallback(async (project: ConstructionProject) => {
    setProjects((prev) => {
      const next = prev.map((p) => (p.id === project.id ? project : p));
      AsyncStorage.setItem("projects", JSON.stringify(next));
      return next;
    });
  }, []);

  const addExpense = useCallback(
    (projectId: string, expense: ProjectExpense) => {
      setProjects((prev) => {
        const next = prev.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            spentCost: p.spentCost + expense.amount,
            expenses: [expense, ...(p.expenses ?? [])],
          };
        });
        AsyncStorage.setItem("projects", JSON.stringify(next));
        return next;
      });
    },
    [],
  );

  const deleteExpense = useCallback((projectId: string, expenseId: string) => {
    setProjects((prev) => {
      const next = prev.map((p) => {
        if (p.id !== projectId) return p;
        const removed = (p.expenses ?? []).find((e) => e.id === expenseId);
        return {
          ...p,
          spentCost: Math.max(0, p.spentCost - (removed?.amount ?? 0)),
          expenses: (p.expenses ?? []).filter((e) => e.id !== expenseId),
        };
      });
      AsyncStorage.setItem("projects", JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projectId);
      AsyncStorage.setItem("projects", JSON.stringify(next));
      return next;
    });
  }, []);

  const updateExpense = useCallback(
    (projectId: string, expenseId: string, updatedExpense: ProjectExpense) => {
      setProjects((prev) => {
        const next = prev.map((project) => {
          if (project.id !== projectId) return project;

          const oldExpense = project.expenses.find((e) => e.id === expenseId);

          const newSpent =
            project.spentCost -
            (oldExpense?.amount || 0) +
            updatedExpense.amount;

          return {
            ...project,
            spentCost: newSpent,
            expenses: project.expenses.map((e) =>
              e.id === expenseId ? updatedExpense : e,
            ),
          };
        });

        AsyncStorage.setItem("projects", JSON.stringify(next));

        return next;
      });
    },
    [],
  );

  const setUser = useCallback(
    async (u: { name: string; phone: string; city: string }) => {
      setUserState(u);
      await AsyncStorage.setItem("user", JSON.stringify(u));
    },
    [],
  );

  const deleteListing = useCallback(async (id: string) => {
    setListings((prev) => {
      const next = prev.filter((x) => x.id !== id);

      AsyncStorage.setItem("listings", JSON.stringify(next));

      return next;
    });
  }, []);

  const markListingSold = useCallback(async (id: string) => {
    setListings((prev) => {
      const next = prev.map((item) =>
        item.id === id
          ? {
              ...item,
              isSold: !item.isSold,
            }
          : item,
      );

      AsyncStorage.setItem("listings", JSON.stringify(next));

      return next;
    });
  }, []);

  const updateListing = useCallback((listing: LandListing) => {
    setListings((prev) => {
      const next = prev.map((l) => (l.id === listing.id ? listing : l));

      AsyncStorage.setItem("listings", JSON.stringify(next));

      return next;
    });
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem("user");
    setUserState(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        listings,
        savedIds,
        plans,
        projects,
        user,
        toggleSave,
        addListing,
        addPlan,
        deletePlan,
        addProject,
        deleteProject,
        updateProject,
        addExpense,
        deleteExpense,
        updateExpense,
        setUser,
        deleteListing,
        markListingSold,
        updateListing,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
