import { Colors } from "@/constants/theme"
import { LinearGradient } from "expo-linear-gradient"
import { StyleSheet, View } from "react-native"
import { HeartIcon } from "./icons"

const GradientHeart = () => {
    return (
        <View style={styles.heartIconContainer}>
            <LinearGradient
                colors={[Colors.orangeTransparent,Colors.pinkTransparent, Colors.blueTransparent]}
                start={{x: 0, y: 0}}
                end={{ x: 1, y: 2 }}
                locations={[0.01, 0.5, 1]}
                style={styles.background}
                />
            <HeartIcon size={45} fill='white' color='white'/>
        </View>
    )
}

const styles = StyleSheet.create({
    heartIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 90,
    marginBottom: 30
    },
    background: {
    // elevation: 1, // box shadow bugado
    padding: 35,
    paddingBottom: 50,
    borderRadius: 20,
    position: 'absolute',
    left: 0,
    right: 0,
    top: -20,
    height: '100%',
    },
})

export default GradientHeart;