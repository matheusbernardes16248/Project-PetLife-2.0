import { Link } from 'expo-router';
import { Button } from "./ui/button";
  
export default function NewVaccineButton({ petId, petName }: { petId: string, petName?: string }) {
    return (
    <Link 
           href={{
        
        pathname: "/shared/pets/[petId]/vaccines/add-vaccines",
        params: { 
            petId: petId,      
            petName: petName    
        }
    }} 
    asChild
        >
            <Button 
                title="+ Nova Vacina"
                size="sm"
                variant="outline"
                fullWidth={false}
                textStyle={{ color: '#ff6900' }}
            />
        </Link>
    )
}


  
