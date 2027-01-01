// Shared details for the Job Script Helper pages: Overview, Write a script, Explain my script and Clusters.
// The app itself comes from a release of Dr-Titus100/job-script-helper, pinned in games.config.json.
import games from "./games.generated.json";
import type { Lang } from "../i18n/routes";

export const app = games["job-script-helper"];
export const version = app.version.replace(/^v/, "");
// Where the release files land (see "folder" in games.config.json).
export const files = "/tools/job-script-helper";

type T = Record<Lang, string>;
export interface Cluster {
  id: string;
  name: string;
  scheduler: string;
  /** What the app knows about the cluster and checks for it. */
  knows: T;
  /** The date the preset's values were last checked against the docs. */
  checked: string;
  source: string;
}

// One row per preset in the v0.5.0 release, in the order of its README table.
// The ids match the preset ids in the app, and the Worker's FAVORITES list for reviews.
export const clusters: Cluster[] = [
  {
    id: "generic", name: "Any cluster", scheduler: "Slurm, PBS Pro, LSF", checked: "2026-12-31", source: "https://slurm.schedmd.com/sbatch.html",
    knows: {
      en: "No limits, so only the general checks run.",
      es: "Ningún límite, así que solo se hacen las comprobaciones generales.",
      fr: "Aucune limite, donc seules les vérifications générales s'appliquent.",
    },
  },
  {
    id: "borah", name: "Borah (Boise State)", scheduler: "Slurm", checked: "2026-12-31", source: "https://hpc.boisestate.edu/en/latest/scheduling/",
    knows: {
      en: "Partitions, node sizes and GPU types.",
      es: "Particiones, tamaño de los nodos y tipos de GPU.",
      fr: "Partitions, taille des nœuds et types de GPU.",
    },
  },
  {
    id: "lemhi", name: "Lemhi (Idaho C3+3)", scheduler: "Slurm", checked: "2026-12-31", source: "https://docs.c3plus3.org/docs/help/Tutorials/Partitions.html",
    knows: {
      en: "Partitions and node sizes. Lemhi replaced Falcon in December 2025.",
      es: "Particiones y tamaño de los nodos. Lemhi reemplazó a Falcon en diciembre de 2025.",
      fr: "Partitions et taille des nœuds. Lemhi a remplacé Falcon en décembre 2025.",
    },
  },
  {
    id: "nersc", name: "Perlmutter (NERSC)", scheduler: "Slurm", checked: "2026-12-31", source: "https://docs.nersc.gov/jobs/policy/",
    knows: {
      en: "QOS and constraint lines in place of a partition.",
      es: "Líneas de QOS y de restricción en lugar de una partición.",
      fr: "Des lignes QOS et de contrainte à la place d'une partition.",
    },
  },
  {
    id: "anvil", name: "Anvil (Purdue, NSF ACCESS)", scheduler: "Slurm", checked: "2027-01-01", source: "https://docs.rcac.purdue.edu/userguides/anvil/jobs",
    knows: {
      en: "Partitions, node sizes and the account every job needs.",
      es: "Particiones, tamaño de los nodos y la cuenta que necesita cada trabajo.",
      fr: "Partitions, taille des nœuds et le compte que chaque tâche doit indiquer.",
    },
  },
  {
    id: "expanse", name: "Expanse (SDSC, NSF ACCESS)", scheduler: "Slurm", checked: "2027-01-01", source: "https://expanse-docs.sdsc.edu/running-jobs",
    knows: {
      en: "Shared, whole-node, GPU and preempt partitions.",
      es: "Particiones compartidas, de nodo completo, de GPU y expropiables.",
      fr: "Partitions partagées, à nœud entier, GPU et préemptibles.",
    },
  },
  {
    id: "delta", name: "Delta (NCSA, NSF ACCESS)", scheduler: "Slurm", checked: "2027-01-01", source: "https://docs.ncsa.illinois.edu/systems/delta/en/latest/user_guide/running_jobs.html",
    knows: {
      en: "GPU partitions by type, asked for with --gpus-per-node.",
      es: "Particiones de GPU por tipo, que se piden con --gpus-per-node.",
      fr: "Partitions GPU par type, demandées avec --gpus-per-node.",
    },
  },
  {
    id: "bridges2", name: "Bridges-2 (PSC, NSF ACCESS)", scheduler: "Slurm", checked: "2027-01-01", source: "https://www.psc.edu/resources/bridges-2/user-guide/",
    knows: {
      en: "GPU jobs must name a GPU type, and the page stops you if one is missing.",
      es: "Los trabajos de GPU deben indicar un tipo de GPU, y la página te avisa si falta.",
      fr: "Une tâche GPU doit indiquer un type de GPU, et la page vous arrête s'il manque.",
    },
  },
  {
    id: "frontier", name: "Frontier (OLCF)", scheduler: "Slurm", checked: "2027-01-01", source: "https://docs.olcf.ornl.gov/systems/frontier_user_guide.html",
    knows: {
      en: "AMD GPUs, and time limits that grow with job size: 2 hours up to 91 nodes, 6 hours up to 183 and 12 hours above that.",
      es: "GPU de AMD y límites de tiempo que crecen con el tamaño del trabajo: 2 horas hasta 91 nodos, 6 horas hasta 183 y 12 horas por encima.",
      fr: "Des GPU AMD, et des limites de temps qui grandissent avec la taille de la tâche : 2 heures jusqu'à 91 nœuds, 6 heures jusqu'à 183 et 12 heures au-delà.",
    },
  },
  {
    id: "aurora", name: "Aurora (ALCF)", scheduler: "PBS Pro", checked: "2027-01-01", source: "https://docs.alcf.anl.gov/aurora/running-jobs-aurora/",
    knows: {
      en: "Whole-node select lines, place=scatter, the filesystems line, and no jobs under 256 nodes in prod.",
      es: "Líneas select de nodo completo, place=scatter, la línea filesystems y ningún trabajo de menos de 256 nodos en prod.",
      fr: "Des lignes select à nœud entier, place=scatter, la ligne filesystems, et aucune tâche de moins de 256 nœuds dans prod.",
    },
  },
  {
    id: "aws-parallelcluster", name: "AWS ParallelCluster", scheduler: "Slurm", checked: "2027-01-01", source: "https://docs.aws.amazon.com/parallelcluster/latest/ug/multiple-queue-mode-slurm-user-guide-v3.html",
    knows: {
      en: "An EC2 instance type field for --constraint, nodes that start on demand, and memory limits the admin has to turn on.",
      es: "Un campo de tipo de instancia EC2 para --constraint, nodos que arrancan cuando hacen falta y límites de memoria que el administrador debe activar.",
      fr: "Un champ de type d'instance EC2 pour --constraint, des nœuds qui démarrent à la demande, et des limites de mémoire que l'administrateur doit activer.",
    },
  },
  {
    id: "aws-pcs", name: "AWS PCS", scheduler: "Slurm", checked: "2027-01-01", source: "https://docs.aws.amazon.com/pcs/latest/userguide/slurm-custom-settings-cng.html",
    knows: {
      en: "The same instance type field, and what PCS needs for node features.",
      es: "El mismo campo de tipo de instancia y lo que PCS necesita para las características de los nodos.",
      fr: "Le même champ de type d'instance, et ce dont PCS a besoin pour les caractéristiques des nœuds.",
    },
  },
  {
    id: "google-cloud", name: "Google Cloud (Cluster Toolkit)", scheduler: "Slurm", checked: "2027-01-01", source: "https://docs.cloud.google.com/cluster-toolkit/docs/modules/slurm-nodeset",
    knows: {
      en: "Notes on nodes that start on demand, with gs:// storage copying.",
      es: "Notas sobre los nodos que arrancan cuando hacen falta, con copia de almacenamiento gs://.",
      fr: "Des notes sur les nœuds qui démarrent à la demande, avec la copie de stockage gs://.",
    },
  },
  {
    id: "azure-cyclecloud", name: "Azure CycleCloud", scheduler: "Slurm", checked: "2027-01-01", source: "https://github.com/Azure/cyclecloud-slurm/blob/master/README.md",
    knows: {
      en: "A VM size field for --constraint in dynamic partitions.",
      es: "Un campo de tamaño de VM para --constraint en las particiones dinámicas.",
      fr: "Un champ de taille de VM pour --constraint dans les partitions dynamiques.",
    },
  },
];

// What a reviewer can name as the cluster they use. The ids must match FAVORITES in worker/index.js.
export const favorites = [
  ...clusters.filter((c) => c.id !== "generic").map((c) => ({ id: c.id, label: c.name })),
  { id: "other", label: "Another cluster" },
];
