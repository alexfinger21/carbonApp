import { TextInput, View, Image, TouchableOpacity } from "react-native"
import styles from "../styles/mainStyles.js"
import DropShadow from "react-native-drop-shadow"

function RenderReveal({ base, reveal, isRevealed, onReveal, yShift, iconOpacity }) {
    if (reveal) {
        return (<TouchableOpacity style={styles.formReveal} onPress={onReveal}>
            <Image source={isRevealed ? reveal : base} style={[styles.revealIcon, {
                opacity: iconOpacity - 0.1,
                transform: [
                    { translateY: yShift != null && yShift != undefined ? yShift : 0, }
                ]
            }
            ]
            } />
            
        </TouchableOpacity>)
    }
}

const FormTextArea = ({ icon, autoCorrect=false, iconOpacity, placeholder, type, onChangeText, onEndEditing, yShift, base, reveal, isRevealed, onReveal }) => {
    return (
        <DropShadow style={styles.formTextAreaShadow}>
            <View style={styles.formTextArea}>
                <Image source={icon} style={[styles.formIcon, {
                    opacity: iconOpacity ? iconOpacity : 1,
                    transform: [
                        { translateY: yShift != null && yShift != undefined ? yShift : 0, }
                    ]
                }
                ]
                } />
                <TextInput
                    autoCorrect={false}
                    spellCheck={false}
                    style={styles.formInput}
                    placeholder={placeholder}
                    placeholderTextColor={"#89888A"}
                    type={type}
                    secureTextEntry={type == "password" && !isRevealed ? true : false}
                    onChangeText={onChangeText}
                    onEndEditing={onEndEditing}
                />
                <RenderReveal 
                    base={base} 
                    reveal={reveal} 
                    isRevealed={isRevealed} 
                    onReveal={onReveal} 
                    yShift={yShift} 
                    iconOpacity={iconOpacity}
                />
            </View>
        </DropShadow>
    )
}

export default FormTextArea