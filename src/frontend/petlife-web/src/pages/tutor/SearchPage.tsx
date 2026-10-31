import {
  Search,
  MapPin,
  Calendar,
  Loader,
  User as UserImage,
} from "lucide-react";
import styles from "./SearchPage.module.css";
import TutorLayout from "../../components/layout/TutorLayout";
import { useEffect, useState } from "react";
import { User } from "../../types";
import api, { baseURL } from "../../api/client";
import VetCard from "../../components/tutor/VetCard";

export default function SearchPage() {
  const veterinarios = [
    {
      nome: "Dra. Cecília Modica",
      crmv: "CRMV: MG-12345",
      bairro: "Bairro Savassi, Belo Horizonte - MG",
      clinica: "Clínica Veterinária Vida Pet",
      avaliacao: "4,9",
      totalAvaliacoes: "128 avaliações",
      tags: ["Clínica geral", "Vacinação", "Consultas"],
      foto: "https://images.unsplash.com/photo-1594824813575-5349e5d71018?auto=format&fit=crop&q=80&w=200",
    },
    {
      nome: "Dr. Rafael Campos",
      crmv: "CRMV: MG-67890",
      bairro: "Bairro Funcionários, Belo Horizonte - MG",
      clinica: "Pet Center",
      avaliacao: "4,8",
      totalAvaliacoes: "96 avaliações",
      tags: ["Clínica geral", "Cirurgia", "Dermatologia"],
      foto: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
    },
    {
      nome: "Dra. Marina Soares",
      crmv: "CRMV: SP-12345",
      bairro: "Bairro Santa Efigênia, Belo Horizonte - MG",
      clinica: "Centro Veterinário Pró Pet",
      avaliacao: "4,7",
      totalAvaliacoes: "74 avaliações",
      tags: ["Clínica geral", "Vacinação", "Medicina interna"],
      foto: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200",
    },
  ];

  const [data, setData] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const getData = () => {
    setLoading(true);
    api
      .get(`${baseURL}/api/users/vets`)
      .then((data) => {
        setData(data.data);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    getData();
  }, []);

  return (
    <TutorLayout>
      <div className={styles.container}>
        <div className={styles.wrapper}>
          <div className={styles.headerRow}>
            <div>
              <h1 className={styles.title}>Buscar veterinários</h1>
              <p className={styles.subtitle}>
                Encontre veterinários próximos e compartilhe o perfil dos seus
                pets
              </p>
            </div>
          </div>
          <div className={styles.searchContainer}>
            <Search className={styles.searchIcon} />
            <input
              disabled={loading}
              type="text"
              placeholder="Buscar por nome, endereço, ou CRMV..."
              className={styles.searchInput}
            />
          </div>
          {loading ? (
            <div className={styles.loader}>
              <Loader />
            </div>
          ) : (
            <>
              <p className={styles.resultsCount}>
                {data.length} Veterinários cadastrados
              </p>
              <div className={styles.vetList}>
                {data.map((vet) => (
                  <VetCard key={vet.id} vet={vet} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </TutorLayout>
  );
}
