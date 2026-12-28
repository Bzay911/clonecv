import { ScrollView, View } from "react-native";

import type { SaveStatus } from "../../hooks/use-autosave";
import BasicsForm from "./basics-form";
import EducationForm from "./education-form";
import ExperienceForm from "./experience-form";
import {type FormProps } from "./fields";
import ProjectsForm from "./projects-form";
import SkillsForm from "./skills-form";
import EdgeFade from "../edge-fade";
import SaveIndicator from "../save-indicator";
import CertificationsForm from "./certifications-form";
import ReferencesForm from "./references-form";
import CustomSectionsForm from "./custom-sections-form";

type EditPanelProps = FormProps & {
  saveStatus: SaveStatus;
  onRetry: () => void;
};

export default function EditPanel({
  content,
  onChange,
  saveStatus,
  onRetry,
}: EditPanelProps) {
  return (
    <View className="flex-1">
      <ScrollView
        automaticallyAdjustKeyboardInsets // iOS: scrolls the field you tap above the keyboard
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-6 px-4 pb-10 pt-3"
      >
        <BasicsForm
          content={content}
          onChange={onChange}
          status={<SaveIndicator status={saveStatus} onRetry={onRetry} />}
        />
        <ExperienceForm content={content} onChange={onChange} />
        <SkillsForm content={content} onChange={onChange} />
        <EducationForm content={content} onChange={onChange} />
        <ProjectsForm content={content} onChange={onChange} />
        <CertificationsForm content={content} onChange={onChange} />
        <ReferencesForm content={content} onChange={onChange} />
        <CustomSectionsForm content={content} onChange={onChange} />
      </ScrollView>
      <EdgeFade />
    </View>
  );
}
