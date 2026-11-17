import { Colors } from "@/constants/theme"
import { LinearGradient } from "expo-linear-gradient"
import { Pressable, StyleSheet } from "react-native"
import { ThemedText } from "./themed-text"

interface GradientButton {
    disabled?: boolean
    text: string
    handlePress: () => void
}

const GradientButton = ({disabled = false, text, handlePress}: GradientButton) => {

    const color1 = disabled ? '#bbbbbb': Colors.orangeMedium
    const color2 = disabled ? '#afafaf': Colors.pinkMedium

    return (
        <LinearGradient 
            style={styles.gradientButton}
            colors={[color1, color2]}
            start={{x: 0, y: 0}}
            end={{ x: 1.5, y: 2 }}
            locations={[0.01, 0.5]}>
            <Pressable
                disabled={disabled}
                onPress={handlePress}
                style={styles.pressable}>
                <ThemedText lightColor='white'>{text}</ThemedText>
            </Pressable>
        </LinearGradient>
    )
}

const styles = StyleSheet.create({
    gradientButton: {
        height: 45,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white'
    },
    pressable: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
})

export default GradientButton;