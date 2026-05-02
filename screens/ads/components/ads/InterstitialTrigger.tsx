import React from "react";
import { Button } from "react-native";
import { adManager } from "../../AdManager";

export default function RewardedButton() {
  const handlePress = async () => {
    const success = await adManager.showRewarded();

    if (success) {
      console.log("User rewarded → unlock download");
    } else {
      console.log("No reward");
    }
  };

  return <Button title="Watch Ad to Download" onPress={handlePress} />;
}