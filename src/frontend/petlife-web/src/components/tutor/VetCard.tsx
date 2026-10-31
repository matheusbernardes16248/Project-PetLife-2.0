import { Calendar, MapPin, User as UserImage } from "lucide-react";
import styles from "./VetCard.module.css";
import { User } from "../../types";
const VetCard = ({ vet }: { vet: User }) => {
  return (
    <div key={vet.id} className={styles.vetCard}>
      <div className={styles.vetInfoLeft}>
        <div className={styles.avatarContainer}>
          <div className={styles.noImage}>
            <UserImage width={35} height={35} color="grey" />
          </div>
          {/* <img
                          src={vet.imagem ?? UserImage}
                          alt={vet.name}
                          className={styles.avatarImg}
                        /> */}
        </div>

        <div className={styles.vetDetails}>
          <div className={styles.vetNameRow}>
            <h3 className={styles.vetName}>{vet.name}</h3>
            <span className={styles.crmvBadge}>
              CRMV: {vet.crmv ?? "Não cadastrado"}
            </span>
          </div>

          <div className={styles.vetLocationRow}>
            <span className={styles.flexCenter}>
              <MapPin className={styles.tinyIconGray} />{" "}
              {vet.endereço ?? "Endereço não cadastrado"}
            </span>
          </div>
        </div>
      </div>
      <div className={styles.vetActionRight}>
        <button className={styles.selectBtn}>
          <Calendar className={styles.btnIcon} /> Selecionar profissional
        </button>
      </div>
    </div>
  );
};

export default VetCard;
