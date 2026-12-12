
import React, { useEffect, useRef, useState } from "react";
import {
  SafeAreaView, View, Text, TouchableOpacity, StyleSheet,
  ScrollView, TextInput, Image, Alert, StatusBar
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

const PURPLE = "#A855F7";
const BG = "#090711";
const PANEL = "#171225";
const filters = [
  { id: "none", name: "Original", emoji: "✨" },
  { id: "glow", name: "Purple Glow", emoji: "💜" },
  { id: "crown", name: "Royal Crown", emoji: "👑" },
  { id: "butterfly", name: "Butterflies", emoji: "🦋" },
  { id: "gold", name: "Golden Stars", emoji: "🌟" },
  { id: "beauty", name: "Beauty", emoji: "💄" },
];

export default function App() {
  const [tab, setTab] = useState("Camera");
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef(null);
  const [facing, setFacing] = useState("front");
  const [filter, setFilter] = useState(filters[0]);
  const [photo, setPhoto] = useState(null);
  const [coins] = useState(250);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { from: "Sofie", text: "Ahoj! 💜" },
    { from: "Ty", text: "Ahoj, vítej v Sorry!" },
  ]);

  async function takePhoto() {
    if (!camera.current) return;
    try {
      const result = await camera.current.takePictureAsync({ quality: 0.85 });
      setPhoto(result.uri);
      Alert.alert("Fotka je připravená", "Fotka je zatím dostupná pouze v této ukázce aplikace.");
    } catch (e) {
      Alert.alert("Nepodařilo se vyfotit", "Zkus to prosím znovu.");
    }
  }

  function sendMessage() {
    if (!message.trim()) return;
    setMessages([...messages, { from: "Ty", text: message.trim() }]);
    setMessage("");
  }

  function renderCamera() {
    if (!permission) return <Text style={styles.muted}>Načítám oprávnění kamery…</Text>;
    if (!permission.granted) {
      return <View style={styles.center}>
        <Text style={styles.heading}>Povol kameru</Text>
        <Text style={styles.muted}>Sorry potřebuje přístup ke kameře, aby šlo fotit a natáčet.</Text>
        <TouchableOpacity style={styles.primary} onPress={requestPermission}><Text style={styles.buttonText}>Povolit kameru</Text></TouchableOpacity>
      </View>;
    }
    return <View style={styles.cameraWrap}>
      <CameraView ref={camera} style={styles.camera} facing={facing} />
      {filter.id !== "none" && <View pointerEvents="none" style={styles.filterOverlay}>
        <Text style={styles.filterEmoji}>{filter.emoji}</Text>
        <Text style={styles.filterLabel}>{filter.name}</Text>
      </View>}
      <View style={styles.cameraTop}>
        <Text style={styles.cameraTitle}>SORRY CAMERA</Text>
        <TouchableOpacity onPress={() => setFacing(facing === "front" ? "back" : "front")} style={styles.flip}>
          <Text style={styles.buttonText}>↻</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.cameraBottom}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: 10, paddingHorizontal: 12}}>
          {filters.map(f => <TouchableOpacity key={f.id} onPress={() => setFilter(f)} style={[styles.filterChip, filter.id === f.id && styles.selectedChip]}>
            <Text style={styles.filterChipEmoji}>{f.emoji}</Text><Text style={styles.filterChipText}>{f.name}</Text>
          </TouchableOpacity>)}
        </ScrollView>
        <View style={styles.shutterRow}>
          <TouchableOpacity style={styles.sideButton} onPress={() => photo ? Alert.alert("Poslední fotka", "Fotka byla pořízena v této ukázce.") : Alert.alert("Galerie", "Galerie bude doplněna v další fázi.")}><Text style={styles.buttonText}>▧</Text></TouchableOpacity>
          <TouchableOpacity style={styles.shutterOuter} onPress={takePhoto}><View style={styles.shutterInner}/></TouchableOpacity>
          <TouchableOpacity style={styles.sideButton} onPress={() => Alert.alert("Video", "Nahrávání videa bude doplněno v další fázi.")}><Text style={styles.buttonText}>●</Text></TouchableOpacity>
        </View>
      </View>
    </View>;
  }

  function content() {
    if (tab === "Camera") return renderCamera();
    if (tab === "Stories") return <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.heading}>Příběhy</Text><Text style={styles.muted}>Příběhy budou po zveřejnění viditelné 24 hodin.</Text>
      <View style={styles.storyRow}><View style={styles.addStory}><Text style={{fontSize:28}}>＋</Text></View><Text style={styles.white}>Přidat příběh</Text></View>
      {["Sofie", "Adam", "Niki"].map((n, i) => <View key={n} style={styles.storyItem}><View style={styles.avatar}><Text style={styles.white}>{n[0]}</Text></View><View><Text style={styles.white}>{n}</Text><Text style={styles.muted}>Nový příběh</Text></View></View>)}
    </ScrollView>;
    if (tab === "Chats") return <View style={styles.page}>
      <Text style={styles.heading}>Chaty</Text>
      <ScrollView style={{flex:1}}>{messages.map((m,i)=><View key={i} style={[styles.bubble, m.from === "Ty" && styles.myBubble]}><Text style={styles.white}>{m.text}</Text></View>)}</ScrollView>
      <View style={styles.composer}><TextInput value={message} onChangeText={setMessage} placeholder="Napiš zprávu…" placeholderTextColor="#8B829A" style={styles.input}/><TouchableOpacity onPress={sendMessage} style={styles.send}><Text style={styles.buttonText}>➤</Text></TouchableOpacity></View>
    </View>;
    if (tab === "Coins") return <View style={styles.center}><Text style={{fontSize:54}}>🪙</Text><Text style={styles.heading}>Tvoje mince</Text><Text style={styles.coinCount}>{coins}</Text><Text style={styles.muted}>Ukázkový zůstatek – skutečné mince zatím nejsou napojené na server.</Text></View>;
    return <View style={styles.center}><View style={styles.avatarLarge}><Text style={styles.white}>S</Text></View><Text style={styles.heading}>Můj profil</Text><Text style={styles.muted}>Vítej ve svém světě Sorry 💜</Text><View style={styles.stats}><Text style={styles.white}>0 příspěvků</Text><Text style={styles.white}>0 přátel</Text><Text style={styles.white}>{coins} mincí</Text></View></View>;
  }

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="light-content" backgroundColor={BG}/>
    <View style={styles.header}><Text style={styles.brand}>sorry<Text style={styles.brandDot}>●</Text></Text><Text style={styles.coinPill}>🪙 {coins}</Text></View>
    <View style={styles.body}>{content()}</View>
    <View style={styles.nav}>{["Stories","Chats","Camera","Coins","Profile"].map((t,i)=><TouchableOpacity key={t} onPress={()=>setTab(t)} style={styles.navItem}><Text style={[styles.navIcon, tab===t && styles.activeText]}>{["◉","▤","◎","◈","♙"][i]}</Text><Text style={[styles.navText, tab===t && styles.activeText]}>{t}</Text></TouchableOpacity>)}</View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:BG}, header:{height:58,paddingHorizontal:18,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderBottomColor:"#241B32"},
  brand:{color:"#F8F4FF",fontSize:25,fontWeight:"900",letterSpacing:1},brandDot:{color:PURPLE,fontSize:13},coinPill:{color:"#F6D77A",backgroundColor:"#2A2114",paddingHorizontal:12,paddingVertical:7,borderRadius:18,fontWeight:"700"},
  body:{flex:1},page:{padding:20,flexGrow:1},heading:{fontSize:27,fontWeight:"800",color:"#FFF",marginBottom:10},muted:{color:"#B5AABD",fontSize:14,lineHeight:21},white:{color:"#FFF",fontSize:15},
  center:{flex:1,alignItems:"center",justifyContent:"center",padding:24,gap:12},primary:{backgroundColor:PURPLE,paddingHorizontal:22,paddingVertical:13,borderRadius:22,marginTop:10},buttonText:{color:"#FFF",fontWeight:"800",fontSize:16},
  cameraWrap:{flex:1,backgroundColor:"#090711"},camera:{flex:1},cameraTop:{position:"absolute",top:14,left:16,right:16,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},cameraTitle:{color:"#FFF",fontSize:16,fontWeight:"900",letterSpacing:2,textShadowColor:"#000",textShadowRadius:5},flip:{backgroundColor:"#241B32CC",width:42,height:42,borderRadius:21,alignItems:"center",justifyContent:"center"},
  filterOverlay:{position:"absolute",top:"28%",alignSelf:"center",alignItems:"center"},filterEmoji:{fontSize:58,textShadowColor:"#B56CFF",textShadowRadius:20},filterLabel:{color:"#FFF",fontWeight:"800",backgroundColor:"#21162CCC",paddingHorizontal:12,paddingVertical:5,borderRadius:12,marginTop:8},
  cameraBottom:{position:"absolute",bottom:12,left:0,right:0,gap:20},filterChip:{backgroundColor:"#191222DD",borderRadius:18,padding:10,alignItems:"center",minWidth:72,borderWidth:1,borderColor:"#40304F"},selectedChip:{borderColor:"#D8A5FF",backgroundColor:"#4B2870"},filterChipEmoji:{fontSize:23},filterChipText:{color:"#FFF",fontSize:10,marginTop:4},
  shutterRow:{flexDirection:"row",alignItems:"center",justifyContent:"space-around",paddingBottom:12},sideButton:{width:48,height:48,borderRadius:24,backgroundColor:"#241B32",alignItems:"center",justifyContent:"center"},shutterOuter:{width:76,height:76,borderRadius:38,borderWidth:5,borderColor:"#FFF",alignItems:"center",justifyContent:"center"},shutterInner:{width:60,height:60,borderRadius:30,backgroundColor:"#FFF"},
  nav:{height:66,backgroundColor:"#120D1B",borderTopWidth:1,borderTopColor:"#2A2038",flexDirection:"row",justifyContent:"space-around",alignItems:"center"},navItem:{alignItems:"center",gap:3,flex:1},navIcon:{color:"#8F849D",fontSize:22},navText:{color:"#8F849D",fontSize:10},activeText:{color:"#D8A5FF"},
  storyRow:{flexDirection:"row",alignItems:"center",gap:12,marginVertical:22},addStory:{width:58,height:58,borderRadius:29,borderWidth:2,borderColor:PURPLE,alignItems:"center",justifyContent:"center"},storyItem:{flexDirection:"row",alignItems:"center",gap:14,paddingVertical:12,borderBottomWidth:1,borderBottomColor:"#241B32"},avatar:{width:48,height:48,borderRadius:24,backgroundColor:"#55317A",alignItems:"center",justifyContent:"center"},bubble:{alignSelf:"flex-start",backgroundColor:"#2B2038",padding:12,borderRadius:16,marginVertical:5,maxWidth:"80%"},myBubble:{alignSelf:"flex-end",backgroundColor:"#7137A7"},composer:{flexDirection:"row",gap:8,alignItems:"center",paddingTop:10},input:{flex:1,backgroundColor:PANEL,color:"#FFF",paddingHorizontal:14,paddingVertical:12,borderRadius:22},send:{backgroundColor:PURPLE,width:44,height:44,borderRadius:22,alignItems:"center",justifyContent:"center"},coinCount:{fontSize:48,fontWeight:"900",color:"#F6D77A"},avatarLarge:{width:90,height:90,borderRadius:45,backgroundColor:"#633B8D",alignItems:"center",justifyContent:"center"},stats:{flexDirection:"row",gap:18,marginTop:24}
});
