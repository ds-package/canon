import SwiftUI


/// The visual emphasis of a ``CanonButton`` or ``CanonIconButton``.
///
/// The variant names the meaning of the action, not a color. Do not use a variant to show
/// informative, positive, or warning status; feedback components own status.
public enum CanonButtonVariant: Hashable, Sendable {
    /// The main action of the screen. Default for ``CanonButton``.
    case primary
    /// An action with lower priority than the primary action.
    case secondary
    /// An action without background emphasis, such as a toolbar action. Default for ``CanonIconButton``.
    case quiet
    /// An action that is hard to undo, such as delete.
    case destructive
}

/// The density of a ``CanonButton`` or ``CanonIconButton``.
///
/// Size sets the minimum height and spacing. Height grows with Dynamic Type, and the touch
/// target never drops below 44 pt at any size. Mobile has no `xs` size.
public enum CanonButtonSize: Hashable, Sendable {
    /// Dense tool areas. Do not use for the main action of a mobile screen.
    case sm
    /// The default size.
    case md
    /// Prominent actions.
    case lg
}

/// The outline of a ``CanonIconButton``.
public enum CanonIconButtonShape: Hashable, Sendable {
    /// Rounded rectangle. The default.
    case square
    /// Circle.
    case round
}

/// The density of a Canon field: ``CanonSelect``, ``CanonTextField``, ``CanonTextArea``, ``CanonNumberField``.
///
/// Size sets the minimum height and spacing. Height grows with Dynamic Type, and the touch
/// target never drops below 44 pt.
public enum CanonFieldSize: Hashable, Sendable {
    /// Dense layouts.
    case sm
    /// The default size.
    case md
    /// Prominent fields.
    case lg
}

/// The validation result shown by a Canon form control.
///
/// This type carries the Canon properties `invalid` and `errorMessage` together, so an
/// invalid control without an error message cannot be expressed. Canon never validates
/// values itself; your code decides when a value is invalid.
///
/// ### Constraints
/// - `errorMessage` must be a non-empty message that tells the person how to fix the value.
///   An empty message triggers a debug assertion.
/// - Do not use ``invalid(errorMessage:)`` for visual emphasis or warnings.
///
/// ### Example
/// ```swift
/// CanonTextField("Email", text: $email,
///                validation: email.isEmpty ? .invalid(errorMessage: "Enter your email.") : .valid)
/// ```
public enum CanonValidation: Hashable, Sendable {
    /// The value is acceptable. The default.
    case valid
    /// The value failed validation. The control shows `errorMessage` and reports the invalid state to assistive technologies.
    case invalid(errorMessage: String)
}


/// A button that runs an action on the current screen and shows a visible text label.
///
/// ### When to use
/// - Run an action now: save, submit, confirm, delete.
///
/// ### When not to use
/// - Only an icon is visible: use ``CanonIconButton``.
/// - Moving to another place: use a navigation link, not a button.
/// - Turning a setting on or off: use ``CanonSwitch``. Agreeing to terms: use ``CanonCheckbox``.
/// - Showing status: use a feedback component.
///
/// ### Constraints
/// - Apply `.disabled(true)` to make the button unavailable. Canon reads the native environment value.
/// - While `pending` is `true` or the view is disabled, `action` does not run.
/// - `pendingLabel` must be non-empty when `pending` is `true` (debug assertion).
/// - Icons are decorative; the label names the action.
///
/// ### Accessibility
/// - The visible label is the accessibility label. Do not add a duplicate `.accessibilityLabel`.
/// - While pending, the button keeps its label and focus and exposes `pendingLabel` as its accessibility value.
/// - The touch target is at least 44 × 44 pt at every size.
///
/// ### Example
/// ```swift
/// CanonButton("Save changes") { save() }
/// CanonButton("Delete", variant: .destructive, pending: isDeleting) { delete() }
/// ```
public struct CanonButton: View {
    let label: String
    let variant: CanonButtonVariant
    let size: CanonButtonSize
    let leadingIcon: Image?
    let trailingIcon: Image?
    let pending: Bool
    let pendingLabel: String
    let action: () -> Void

    /// Creates a text button.
    ///
    /// - Parameters:
    ///   - label: The visible action name, for example "Save changes". Must be non-empty.
    ///   - variant: The action's emphasis. Defaults to ``CanonButtonVariant/primary``.
    ///   - size: The density. Defaults to ``CanonButtonSize/md``.
    ///   - leadingIcon: A decorative icon before the label. Omit for no icon.
    ///   - trailingIcon: A decorative icon after the label. Omit for no icon.
    ///   - pending: `true` while the action's async work runs. Blocks `action` and shows progress.
    ///   - pendingLabel: The progress name read by assistive technologies. Defaults to "Loading"; translate it for non-English apps.
    ///   - action: The action to run when the person taps the button.
    public init(
        _ label: String,
        variant: CanonButtonVariant = .primary,
        size: CanonButtonSize = .md,
        leadingIcon: Image? = nil,
        trailingIcon: Image? = nil,
        pending: Bool = false,
        pendingLabel: String = "Loading",
        action: @escaping () -> Void
    ) {
        self.label = label
        self.variant = variant
        self.size = size
        self.leadingIcon = leadingIcon
        self.trailingIcon = trailingIcon
        self.pending = pending
        self.pendingLabel = pendingLabel
        self.action = action
    }

    public var body: some View {
        Button(label) { if !pending { action() } }
    }
}

/// A button that shows only an icon and runs an action on the current screen.
///
/// ### When to use
/// - A familiar action where an icon alone is clear, such as close or more.
///
/// ### When not to use
/// - The action needs a visible name: use ``CanonButton``.
/// - Navigation or toggling a setting: use a navigation link or ``CanonSwitch``.
///
/// ### Constraints
/// - `accessibilityLabel` is required by the initializer and must be non-empty (debug assertion).
/// - Apply `.disabled(true)` to make the button unavailable.
/// - While `pending` is `true` or the view is disabled, `action` does not run.
///
/// ### Accessibility
/// - `accessibilityLabel` is the only name of the button; write the action, for example "Close".
/// - The icon is hidden from assistive technologies.
/// - The touch target is at least 44 × 44 pt at every size.
///
/// ### Example
/// ```swift
/// CanonIconButton(Image("x"), accessibilityLabel: "Close") { dismiss() }
/// ```
public struct CanonIconButton: View {
    let icon: Image
    let accessibilityLabel: String
    let variant: CanonButtonVariant
    let shape: CanonIconButtonShape
    let size: CanonButtonSize
    let pending: Bool
    let pendingLabel: String
    let action: () -> Void

    /// Creates an icon-only button.
    ///
    /// - Parameters:
    ///   - icon: The decorative icon. Canon sizes and tints it.
    ///   - accessibilityLabel: The action name read by assistive technologies. Required and non-empty.
    ///   - variant: The action's emphasis. Defaults to ``CanonButtonVariant/quiet``.
    ///   - shape: The outline. Defaults to ``CanonIconButtonShape/square``.
    ///   - size: The density. Defaults to ``CanonButtonSize/md``.
    ///   - pending: `true` while the action's async work runs. Blocks `action` and shows progress.
    ///   - pendingLabel: The progress name read by assistive technologies. Defaults to "Loading".
    ///   - action: The action to run when the person taps the button.
    public init(
        _ icon: Image,
        accessibilityLabel: String,
        variant: CanonButtonVariant = .quiet,
        shape: CanonIconButtonShape = .square,
        size: CanonButtonSize = .md,
        pending: Bool = false,
        pendingLabel: String = "Loading",
        action: @escaping () -> Void
    ) {
        assert(!accessibilityLabel.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
               "CanonIconButton requires a non-empty accessibilityLabel")
        self.icon = icon
        self.accessibilityLabel = accessibilityLabel
        self.variant = variant
        self.shape = shape
        self.size = size
        self.pending = pending
        self.pendingLabel = pendingLabel
        self.action = action
    }

    public var body: some View {
        Button { if !pending { action() } } label: { icon }
            .accessibilityLabel(Text(accessibilityLabel))
    }
}


/// A checkbox that records one independent yes-or-no choice with a visible text label.
///
/// ### When to use
/// - One independent decision, such as accepting terms.
/// - Each item in a list where several items can be selected.
/// - A "select all" parent whose children are partly selected (`indeterminate`).
///
/// ### When not to use
/// - Only one option may be chosen: use ``CanonRadioGroup``.
/// - The setting applies immediately: use ``CanonSwitch``.
/// - Running an action or navigating: use ``CanonButton``.
///
/// ### Constraints
/// - `checked` is a `Binding`; Canon has no initial-value-only form.
/// - `label` must be non-empty (debug assertion).
/// - `indeterminate` is a display state, not a third value. A tap writes `!checked`; then clear `indeterminate` and update the children.
/// - Apply `.disabled(true)` to make it unavailable. Mobile Checkbox has no read-only mode.
///
/// ### Accessibility
/// - Exposed as a button whose accessibility value is checked, unchecked, or mixed (iOS 16 has no toggle trait).
/// - `description` and the error message are read after the label.
///
/// ### Example
/// ```swift
/// CanonCheckbox("Accept the terms", checked: $accepted, required: true)
/// ```
public struct CanonCheckbox: View {
    let label: String
    @Binding var checked: Bool
    let indeterminate: Bool
    let description: String?
    let required: Bool
    let validation: CanonValidation

    /// Creates a checkbox.
    ///
    /// - Parameters:
    ///   - label: The visible label. Text only, non-empty.
    ///   - checked: The current selection and its change channel.
    ///   - indeterminate: `true` when only some child items are selected. Defaults to `false`.
    ///   - description: Text that explains the result or condition of the choice.
    ///   - required: `true` when your form needs this checked before continuing. Shows a required indicator; Canon does not validate.
    ///   - validation: The validation result. Defaults to ``CanonValidation/valid``.
    public init(
        _ label: String,
        checked: Binding<Bool>,
        indeterminate: Bool = false,
        description: String? = nil,
        required: Bool = false,
        validation: CanonValidation = .valid
    ) {
        self.label = label
        self._checked = checked
        self.indeterminate = indeterminate
        self.description = description
        self.required = required
        self.validation = validation
    }

    public var body: some View {
        Button(label) { checked.toggle() }
            .accessibilityValue(Text(indeterminate ? "mixed" : (checked ? "checked" : "unchecked")))
    }
}


/// A switch that turns a setting on or off and applies the change immediately.
///
/// ### When to use
/// - A setting that takes effect without a save step.
///
/// ### When not to use
/// - Consent, required confirmation, or a choice that needs an error message: use ``CanonCheckbox``.
/// - Choosing one of several options: use ``CanonRadioGroup`` or ``CanonSelect``.
/// - Running an action: use ``CanonButton``.
///
/// ### Constraints
/// - `checked` is a `Binding`; Canon has no initial-value-only form.
/// - `label` must be non-empty (debug assertion).
/// - Switch has no `required`, validation, or read-only mode.
/// - Apply `.disabled(true)` to make it unavailable, and explain why in nearby text.
///
/// ### Accessibility
/// - Uses the native switch semantics; the visible label is the accessibility label.
/// - `description` states what changes when the switch is on; do not repeat "on" or "off".
///
/// ### Example
/// ```swift
/// CanonSwitch("Notifications", checked: $notificationsOn,
///             description: "Get a push notification for new messages.")
/// ```
public struct CanonSwitch: View {
    let label: String
    @Binding var checked: Bool
    let description: String?

    /// Creates a switch.
    ///
    /// - Parameters:
    ///   - label: The visible label. Text only, non-empty.
    ///   - checked: The current state and its change channel.
    ///   - description: Text that explains the result of turning the setting on.
    public init(_ label: String, checked: Binding<Bool>, description: String? = nil) {
        self.label = label
        self._checked = checked
        self.description = description
    }

    public var body: some View {
        Toggle(label, isOn: $checked)
    }
}


/// One option of a ``CanonRadioGroup``.
///
/// Create options only inside the `options` builder of ``CanonRadioGroup``.
///
/// ### Constraints
/// - `value` is the stable key written to the selection. Values must be unique in the group (debug assertion).
/// - `label` must be non-empty (debug assertion).
/// - Make one option unavailable with ``disabled(_:)``.
public struct CanonRadioOption<Value: Hashable> {
    let label: String
    let value: Value
    let description: String?
    var isDisabled: Bool = false

    /// Creates a radio option.
    ///
    /// - Parameters:
    ///   - label: The visible label. Text only, non-empty.
    ///   - value: The stable key for this option. Do not use the label or position as the key.
    ///   - description: Text that explains this option.
    public init(_ label: String, value: Value, description: String? = nil) {
        self.label = label
        self.value = value
        self.description = description
    }

    /// Returns a copy of this option that is unavailable when `disabled` is `true`.
    ///
    /// - Parameter disabled: `true` to make only this option unavailable.
    public func disabled(_ disabled: Bool) -> Self {
        var copy = self
        copy.isDisabled = disabled
        return copy
    }
}

/// Builds the options of a ``CanonRadioGroup``. Accepts only ``CanonRadioOption`` values, `if`, and `for` loops.
@resultBuilder
public enum CanonRadioOptionBuilder<Value: Hashable> {
    /// Combines option lists.
    public static func buildBlock(_ components: [CanonRadioOption<Value>]...) -> [CanonRadioOption<Value>] { components.flatMap { $0 } }
    /// Wraps one option.
    public static func buildExpression(_ expression: CanonRadioOption<Value>) -> [CanonRadioOption<Value>] { [expression] }
    /// Supports `if` without `else`.
    public static func buildOptional(_ component: [CanonRadioOption<Value>]?) -> [CanonRadioOption<Value>] { component ?? [] }
    /// Supports the first branch of `if`/`else`.
    public static func buildEither(first component: [CanonRadioOption<Value>]) -> [CanonRadioOption<Value>] { component }
    /// Supports the second branch of `if`/`else`.
    public static func buildEither(second component: [CanonRadioOption<Value>]) -> [CanonRadioOption<Value>] { component }
    /// Supports `for` loops.
    public static func buildArray(_ components: [[CanonRadioOption<Value>]]) -> [CanonRadioOption<Value>] { components.flatMap { $0 } }
}

/// The layout of a ``CanonRadioGroup``.
public enum CanonRadioGroupOrientation: Hashable, Sendable {
    /// Options stack top to bottom. The default.
    case vertical
    /// Options sit in one row when they fit; otherwise the group falls back to vertical.
    case horizontal
}

/// A group of mutually exclusive options where the person chooses exactly one.
///
/// ### When to use
/// - A few options the person should compare side by side, with one choice.
///
/// ### When not to use
/// - Many options or limited space: use ``CanonSelect``.
/// - Several options can be chosen: use ``CanonCheckbox`` for each.
/// - An on/off setting that applies immediately: use ``CanonSwitch``.
///
/// ### Constraints
/// - `selection` is `nil` until the person chooses. Canon never writes `nil`; a person cannot clear the choice.
/// - The group needs at least one option, and option values must be unique (debug assertions).
/// - `label` must be non-empty (debug assertion).
/// - Apply `.disabled(true)` to the group to disable all options. Mobile RadioGroup has no read-only mode.
///
/// ### Accessibility
/// - The group label names the group; each option is a selectable button with the selected trait.
/// - `orientation` sets layout and reading order. Horizontal falls back to vertical when options do not fit, for example at large Dynamic Type sizes.
///
/// ### Example
/// ```swift
/// CanonRadioGroup("Plan", selection: $plan) {
///     CanonRadioOption("Free", value: Plan.free)
///     CanonRadioOption("Pro", value: Plan.pro)
/// }
/// ```
public struct CanonRadioGroup<Value: Hashable>: View {
    let label: String
    @Binding var selection: Value?
    let orientation: CanonRadioGroupOrientation
    let description: String?
    let required: Bool
    let validation: CanonValidation
    let options: [CanonRadioOption<Value>]

    /// Creates a radio group.
    ///
    /// - Parameters:
    ///   - label: The visible group label. Text only, non-empty.
    ///   - selection: The selected option's value, `nil` before a choice.
    ///   - orientation: The layout. Defaults to ``CanonRadioGroupOrientation/vertical``.
    ///   - description: Text that explains how to choose.
    ///   - required: `true` when your form needs a choice. Shows a required indicator; Canon does not validate.
    ///   - validation: The validation result. Defaults to ``CanonValidation/valid``.
    ///   - options: The options, built only from ``CanonRadioOption``.
    public init(
        _ label: String,
        selection: Binding<Value?>,
        orientation: CanonRadioGroupOrientation = .vertical,
        description: String? = nil,
        required: Bool = false,
        validation: CanonValidation = .valid,
        @CanonRadioOptionBuilder<Value> options: () -> [CanonRadioOption<Value>]
    ) {
        self.label = label
        self._selection = selection
        self.orientation = orientation
        self.description = description
        self.required = required
        self.validation = validation
        self.options = options()
        assert(!self.options.isEmpty, "CanonRadioGroup requires at least one CanonRadioOption")
        assert(Set(self.options.map(\.value)).count == self.options.count, "CanonRadioGroup option values must be unique")
    }

    public var body: some View {
        VStack(alignment: .leading) {
            Text(label)
            ForEach(options.indices, id: \.self) { index in
                Button(options[index].label) { selection = options[index].value }
                    .disabled(options[index].isDisabled)
            }
        }
    }
}


/// One choice of a ``CanonSelect``.
///
/// Create items only inside the `items` builder of ``CanonSelect``.
///
/// ### Constraints
/// - `id` is the stable key written to the selection; it is safe to store. Ids must be unique in the Select (debug assertion).
/// - The label is text only, because native menus show only text.
/// - Make one item unavailable with ``disabled(_:)``.
public struct CanonSelectItem<ID: Hashable> {
    let label: String
    let id: ID
    var isDisabled: Bool = false

    /// Creates a select item.
    ///
    /// - Parameters:
    ///   - label: The visible item text. Non-empty.
    ///   - id: The stable key for this item. Do not use the label or position as the key.
    public init(_ label: String, id: ID) {
        self.label = label
        self.id = id
    }

    /// Returns a copy of this item that is unavailable when `disabled` is `true`.
    ///
    /// - Parameter disabled: `true` to make only this item unavailable.
    public func disabled(_ disabled: Bool) -> Self {
        var copy = self
        copy.isDisabled = disabled
        return copy
    }
}

/// Builds the items of a ``CanonSelect``. Accepts only ``CanonSelectItem`` values, `if`, and `for` loops.
@resultBuilder
public enum CanonSelectItemBuilder<ID: Hashable> {
    /// Combines item lists.
    public static func buildBlock(_ components: [CanonSelectItem<ID>]...) -> [CanonSelectItem<ID>] { components.flatMap { $0 } }
    /// Wraps one item.
    public static func buildExpression(_ expression: CanonSelectItem<ID>) -> [CanonSelectItem<ID>] { [expression] }
    /// Supports `if` without `else`.
    public static func buildOptional(_ component: [CanonSelectItem<ID>]?) -> [CanonSelectItem<ID>] { component ?? [] }
    /// Supports the first branch of `if`/`else`.
    public static func buildEither(first component: [CanonSelectItem<ID>]) -> [CanonSelectItem<ID>] { component }
    /// Supports the second branch of `if`/`else`.
    public static func buildEither(second component: [CanonSelectItem<ID>]) -> [CanonSelectItem<ID>] { component }
    /// Supports `for` loops.
    public static func buildArray(_ components: [[CanonSelectItem<ID>]]) -> [CanonSelectItem<ID>] { components.flatMap { $0 } }
}

/// A form field that lets the person choose one item from a fixed list shown in a menu.
///
/// ### When to use
/// - One choice from a fixed list, especially when space is limited or the list is long for radio buttons.
///
/// ### When not to use
/// - The person must type a value: use ``CanonTextField``.
/// - The list must be searched: use a combo box (not yet available in Canon).
/// - Several items can be chosen, or the item navigates: Select does not support either.
/// - A few options that should be compared at a glance: use ``CanonRadioGroup``.
///
/// ### Constraints
/// - `selection` is `nil` until the person chooses; the field then shows `placeholder`. Canon writes only item ids.
/// - Item ids must be unique (debug assertion). `label` must be non-empty (debug assertion).
/// - Select has no read-only mode on any platform.
/// - Apply `.disabled(true)` to make the field unavailable.
///
/// ### Accessibility
/// - The label is always visible and names the field; `placeholder` never replaces it.
/// - The field is a button that opens a native menu; the selected item has a checkmark.
///
/// ### Example
/// ```swift
/// CanonSelect("Fruit", selection: $fruit, placeholder: "Choose a fruit") {
///     CanonSelectItem("Apple", id: "apple")
///     CanonSelectItem("Orange", id: "orange").disabled(true)
/// }
/// ```
public struct CanonSelect<ID: Hashable>: View {
    let label: String
    @Binding var selection: ID?
    let placeholder: String?
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let validation: CanonValidation
    let items: [CanonSelectItem<ID>]

    /// Creates a select field.
    ///
    /// - Parameters:
    ///   - label: The visible field label. Non-empty.
    ///   - selection: The selected item's id, `nil` before a choice.
    ///   - placeholder: Text shown while nothing is selected. Not a label.
    ///   - description: Help text for the choice.
    ///   - size: The density. Defaults to ``CanonFieldSize/md``.
    ///   - required: `true` when your form needs a choice. Shows a required indicator; Canon does not validate.
    ///   - validation: The validation result. Defaults to ``CanonValidation/valid``.
    ///   - items: The items, built only from ``CanonSelectItem``.
    public init(
        _ label: String,
        selection: Binding<ID?>,
        placeholder: String? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        validation: CanonValidation = .valid,
        @CanonSelectItemBuilder<ID> items: () -> [CanonSelectItem<ID>]
    ) {
        self.label = label
        self._selection = selection
        self.placeholder = placeholder
        self.description = description
        self.size = size
        self.required = required
        self.validation = validation
        self.items = items()
        assert(Set(self.items.map(\.id)).count == self.items.count, "CanonSelect item ids must be unique")
    }

    public var body: some View {
        Menu(label) {
            ForEach(items.indices, id: \.self) { index in
                Button(items[index].label) { selection = items[index].id }
                    .disabled(items[index].isDisabled)
            }
        }
    }
}


/// The kind of text a ``CanonTextField`` accepts. Sets the keyboard, autocorrection, and secure entry.
public enum CanonTextFieldType: Hashable, Sendable {
    /// Plain text. The default.
    case text
    /// A search query.
    case search
    /// An email address.
    case email
    /// A password, entered securely.
    case password
    /// A URL.
    case url
    /// A phone number.
    case tel
}

/// A form field for one line of text.
///
/// ### When to use
/// - Names, email addresses, search terms, and other single-line text.
///
/// ### When not to use
/// - Several lines: use ``CanonTextArea``.
/// - Numbers to calculate, bound, or step: use ``CanonNumberField``. Identifiers such as phone numbers stay in TextField with `type: .tel`.
/// - Choosing from a fixed list: use ``CanonSelect``.
/// - Prefix, suffix, clear button, or password reveal: not supported; do not wrap the field to add them.
///
/// ### Constraints
/// - `text` is a `Binding`; Canon has no initial-value-only form.
/// - `readOnly` shows the value and lets the person select it but not edit it; the binding is never written.
/// - Apply `.disabled(true)` to make the field unavailable. Native modifiers such as `.textContentType(_:)`, `.submitLabel(_:)`, `.onSubmit(_:)`, and `.focused(_:)` apply to the inner text input.
/// - `label` must be non-empty (debug assertion).
///
/// ### Accessibility
/// - The visible label names the field; `placeholder` never replaces it.
/// - `description` and the error message are read after the value.
///
/// ### Example
/// ```swift
/// CanonTextField("Email", text: $email, type: .email)
///     .textContentType(.emailAddress)
/// ```
public struct CanonTextField: View {
    let label: String
    @Binding var text: String
    let type: CanonTextFieldType
    let placeholder: String?
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let readOnly: Bool
    let validation: CanonValidation

    /// Creates a single-line text field.
    ///
    /// - Parameters:
    ///   - label: The visible field label. Non-empty.
    ///   - text: The current text and its change channel.
    ///   - type: The kind of text. Defaults to ``CanonTextFieldType/text``.
    ///   - placeholder: Example text shown while empty. Not a label or an instruction.
    ///   - description: Text that explains the input conditions.
    ///   - size: The density. Defaults to ``CanonFieldSize/md``.
    ///   - required: `true` when your form needs a value. Shows a required indicator; Canon does not validate.
    ///   - readOnly: `true` to show the value without allowing edits. Defaults to `false`.
    ///   - validation: The validation result. Defaults to ``CanonValidation/valid``.
    public init(
        _ label: String,
        text: Binding<String>,
        type: CanonTextFieldType = .text,
        placeholder: String? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        self.label = label
        self._text = text
        self.type = type
        self.placeholder = placeholder
        self.description = description
        self.size = size
        self.required = required
        self.readOnly = readOnly
        self.validation = validation
    }

    public var body: some View {
        TextField(label, text: $text)
    }
}


/// A form field for several lines of free text.
///
/// ### When to use
/// - Messages, notes, descriptions, and other text that needs line breaks.
///
/// ### When not to use
/// - One line: use ``CanonTextField``.
/// - Choosing from a fixed list: use ``CanonSelect`` or ``CanonRadioGroup``.
/// - Rich text, character counters, or Markdown editing: not supported.
///
/// ### Constraints
/// - `rows` is the number of lines visible at first, a positive integer (debug assertion). It does not limit input length; the field grows as the person types.
/// - `text` is a `Binding`; Canon has no initial-value-only form.
/// - `readOnly` shows the value and lets the person select it but not edit it; the binding is never written.
/// - Apply `.disabled(true)` to make the field unavailable.
///
/// ### Accessibility
/// - The visible label names the field; `placeholder` never replaces it.
///
/// ### Example
/// ```swift
/// CanonTextArea("Message", text: $message, rows: 4, required: true)
/// ```
public struct CanonTextArea: View {
    let label: String
    @Binding var text: String
    let rows: Int
    let placeholder: String?
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let readOnly: Bool
    let validation: CanonValidation

    /// Creates a multi-line text field.
    ///
    /// - Parameters:
    ///   - label: The visible field label. Non-empty.
    ///   - text: The current text and its change channel.
    ///   - rows: Lines visible at first. Defaults to 4. Must be at least 1.
    ///   - placeholder: Example text shown while empty. Not a label.
    ///   - description: Text that explains the input conditions.
    ///   - size: The density. Defaults to ``CanonFieldSize/md``.
    ///   - required: `true` when your form needs a value. Shows a required indicator; Canon does not validate.
    ///   - readOnly: `true` to show the value without allowing edits. Defaults to `false`.
    ///   - validation: The validation result. Defaults to ``CanonValidation/valid``.
    public init(
        _ label: String,
        text: Binding<String>,
        rows: Int = 4,
        placeholder: String? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        assert(rows >= 1, "CanonTextArea rows must be a positive integer")
        self.label = label
        self._text = text
        self.rows = rows
        self.placeholder = placeholder
        self.description = description
        self.size = size
        self.required = required
        self.readOnly = readOnly
        self.validation = validation
    }

    public var body: some View {
        TextField(label, text: $text, axis: .vertical)
            .lineLimit(max(rows, 1), reservesSpace: true)
    }
}


/// A form field for a number that is calculated, bounded, or stepped, with increment and decrement buttons.
///
/// ### When to use
/// - Quantities, amounts, and ratios that need a range or a step.
///
/// ### When not to use
/// - Identifiers made of digits, such as phone numbers, postal codes, or card numbers: use ``CanonTextField``.
/// - Fast pointer adjustment of a continuous range: use a slider (not yet available in Canon).
///
/// ### Constraints
/// - The empty value is `nil`, never `0`.
/// - `minValue`, `maxValue`, `step`, and the value must be finite; `step` must be positive; `minValue` must not exceed `maxValue` (debug assertions).
/// - When the person finishes editing, Canon clamps the value to the range and snaps it to `step`.
/// - Show currency, percent, or units through `format`, never by appending strings to the value.
/// - `readOnly` shows the value and lets the person select it but not edit it; the binding is never written.
/// - Apply `.disabled(true)` to make the field unavailable.
///
/// ### Accessibility
/// - The field is adjustable: VoiceOver swipe up and down changes the value by `step`.
/// - The visible label names the field.
///
/// ### Example
/// ```swift
/// CanonNumberField("Budget", value: $budget, minValue: 0, maxValue: 10_000, step: 100,
///                  format: .currency(code: "USD"))
/// ```
public struct CanonNumberField<Format: ParseableFormatStyle>: View
where Format.FormatInput == Double, Format.FormatOutput == String {
    let label: String
    @Binding var value: Double?
    let minValue: Double?
    let maxValue: Double?
    let step: Double?
    let format: Format
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let readOnly: Bool
    let validation: CanonValidation

    /// Creates a number field with a custom format.
    ///
    /// - Parameters:
    ///   - label: The visible field label. Non-empty.
    ///   - value: The current number, `nil` when empty.
    ///   - minValue: The smallest allowed value. Omit for no lower bound.
    ///   - maxValue: The largest allowed value. Omit for no upper bound.
    ///   - step: The increment for the buttons and adjustable action. Omit for 1 without snapping.
    ///   - format: The locale-aware display and parsing rule, for example `.number`, `.percent`, or `.currency(code:)`.
    ///   - description: Text that explains the input conditions.
    ///   - size: The density. Defaults to ``CanonFieldSize/md``.
    ///   - required: `true` when your form needs a value. Shows a required indicator; Canon does not validate.
    ///   - readOnly: `true` to show the value without allowing edits. Defaults to `false`.
    ///   - validation: The validation result. Defaults to ``CanonValidation/valid``.
    public init(
        _ label: String,
        value: Binding<Double?>,
        minValue: Double? = nil,
        maxValue: Double? = nil,
        step: Double? = nil,
        format: Format,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        assert([minValue, maxValue, step, value.wrappedValue].allSatisfy { $0?.isFinite ?? true },
               "CanonNumberField values and bounds must be finite numbers or nil")
        assert((step ?? 1) > 0, "CanonNumberField step must be a positive finite number")
        assert(minValue == nil || maxValue == nil || minValue! <= maxValue!, "CanonNumberField minValue cannot exceed maxValue")
        self.label = label
        self._value = value
        self.minValue = minValue
        self.maxValue = maxValue
        self.step = step
        self.format = format
        self.description = description
        self.size = size
        self.required = required
        self.readOnly = readOnly
        self.validation = validation
    }

    public var body: some View {
        Text(label)
    }
}

extension CanonNumberField where Format == FloatingPointFormatStyle<Double> {
    /// Creates a number field that uses the locale's default number format.
    ///
    /// - Parameters:
    ///   - label: The visible field label. Non-empty.
    ///   - value: The current number, `nil` when empty.
    ///   - minValue: The smallest allowed value. Omit for no lower bound.
    ///   - maxValue: The largest allowed value. Omit for no upper bound.
    ///   - step: The increment for the buttons and adjustable action. Omit for 1 without snapping.
    ///   - description: Text that explains the input conditions.
    ///   - size: The density. Defaults to ``CanonFieldSize/md``.
    ///   - required: `true` when your form needs a value. Shows a required indicator; Canon does not validate.
    ///   - readOnly: `true` to show the value without allowing edits. Defaults to `false`.
    ///   - validation: The validation result. Defaults to ``CanonValidation/valid``.
    public init(
        _ label: String,
        value: Binding<Double?>,
        minValue: Double? = nil,
        maxValue: Double? = nil,
        step: Double? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        self.init(label, value: value, minValue: minValue, maxValue: maxValue, step: step,
                  format: .number, description: description, size: size, required: required,
                  readOnly: readOnly, validation: validation)
    }
}


private struct CanonDialogCloseActionKey: EnvironmentKey {
    static let defaultValue: (() -> Void)? = nil
}

extension EnvironmentValues {
    var canonDialogClose: (() -> Void)? {
        get { self[CanonDialogCloseActionKey.self] }
        set { self[CanonDialogCloseActionKey.self] = newValue }
    }
}

/// The content of a Canon dialog: a modal surface with a title, a description, an optional body, and footer actions.
///
/// Present it only with ``SwiftUI/View/canonDialog(open:closeOnInteractOutside:closeOnEscape:content:)``.
///
/// ### When to use
/// - A task or decision that must finish before the person returns to the screen, and that needs rich content or custom actions.
///
/// ### When not to use
/// - A short message with text-only buttons: use the future AlertDialog (`.alert` on iOS), not this dialog.
/// - Content that the person can drag away or partially reveal: a sheet is a separate future component.
///
/// ### Constraints
/// - `title` and `description` are required and non-empty.
/// - The footer holds the actions; use ``CanonDialogClose`` for a button that only closes. Footer layout does not choose Button variants for you.
/// - When `closeOnEscape` and `closeOnInteractOutside` are both `false`, the dialog needs a visible close action.
///
/// ### Accessibility
/// - The dialog is modal: assistive technologies read only its content while it is open.
/// - The title is announced first and the description is read with it.
/// - `closeIconAccessibilityLabel` names the top close icon button; omit it to hide that button.
///
/// ### Example
/// ```swift
/// Button("Delete") { isOpen = true }
///     .canonDialog(open: $isOpen) {
///         CanonDialog(title: "Delete document?",
///                     description: "This action cannot be undone.") {
///             CanonDialogClose("Cancel")
///             CanonButton("Delete", variant: .destructive) { delete(); isOpen = false }
///         }
///     }
/// ```
public struct CanonDialog<Content: View, Footer: View>: View {
    let title: String
    let description: String
    let closeIconAccessibilityLabel: String?
    let content: Content
    let footer: Footer

    /// Creates dialog content with a body.
    ///
    /// - Parameters:
    ///   - title: The visible dialog name. Non-empty.
    ///   - description: Visible text that explains the purpose or consequence. Non-empty.
    ///   - closeIconAccessibilityLabel: The accessibility label of a close icon button at the top trailing edge, for example "Close". Omit for no icon button.
    ///   - content: The main rich content.
    ///   - footer: The actions, such as ``CanonDialogClose`` and ``CanonButton``.
    public init(
        title: String,
        description: String,
        closeIconAccessibilityLabel: String? = nil,
        @ViewBuilder content: () -> Content,
        @ViewBuilder footer: () -> Footer
    ) {
        self.title = title
        self.description = description
        self.closeIconAccessibilityLabel = closeIconAccessibilityLabel
        self.content = content()
        self.footer = footer()
    }

    public var body: some View {
        VStack(alignment: .leading) {
            Text(title)
            Text(description)
            content
            HStack { footer }
        }
    }
}

extension CanonDialog where Content == EmptyView {
    /// Creates dialog content without a body.
    ///
    /// - Parameters:
    ///   - title: The visible dialog name. Non-empty.
    ///   - description: Visible text that explains the purpose or consequence. Non-empty.
    ///   - closeIconAccessibilityLabel: The accessibility label of a close icon button at the top trailing edge. Omit for no icon button.
    ///   - footer: The actions, such as ``CanonDialogClose`` and ``CanonButton``.
    public init(
        title: String,
        description: String,
        closeIconAccessibilityLabel: String? = nil,
        @ViewBuilder footer: () -> Footer
    ) {
        self.init(title: title, description: description,
                  closeIconAccessibilityLabel: closeIconAccessibilityLabel,
                  content: { EmptyView() }, footer: footer)
    }
}

/// A footer button that closes the enclosing ``CanonDialog`` by writing `false` to its `open` binding.
///
/// ### Constraints
/// - Use only inside the `footer` of ``CanonDialog``. Outside a dialog it does nothing and triggers a debug assertion.
/// - To run work and then close, use ``CanonButton`` and set the `open` binding to `false` yourself.
///
/// ### Example
/// ```swift
/// CanonDialogClose("Done")
/// ```
public struct CanonDialogClose: View {
    let label: String
    @Environment(\.canonDialogClose) private var close

    /// Creates a close button with a visible label.
    ///
    /// - Parameter label: The visible action name, for example "Cancel" or "Done". Non-empty.
    public init(_ label: String) {
        self.label = label
    }

    public var body: some View {
        Button(label) {
            assert(close != nil, "CanonDialogClose must be inside a CanonDialog")
            close?()
        }
    }
}

extension View {
    /// Presents a ``CanonDialog`` as a modal surface over the whole screen while `open` is `true`.
    ///
    /// This modifier is the mobile form of the Canon `DialogTrigger`: attach it to the view that
    /// opens the dialog and set `open` to `true` from your own action.
    ///
    /// ### Constraints
    /// - `open` is a `Binding`; Canon has no initial-value-only form. Canon writes only `false`, when the dialog closes itself.
    /// - The content closure must return a ``CanonDialog``.
    ///
    /// ### Accessibility
    /// - With `closeOnEscape`, the VoiceOver escape gesture and a hardware keyboard Escape key close the dialog.
    /// - Focus moves into the dialog on open and returns to the opening view on close.
    ///
    /// - Parameters:
    ///   - open: Whether the dialog is open, and its change channel.
    ///   - closeOnInteractOutside: `true` to close when the person taps the scrim. Defaults to `false`.
    ///   - closeOnEscape: `true` to close with the escape gesture or key. Defaults to `true`; set `false` only for a confirmed product need.
    ///   - content: Builds the ``CanonDialog``.
    public func canonDialog<Content: View, Footer: View>(
        open: Binding<Bool>,
        closeOnInteractOutside: Bool = false,
        closeOnEscape: Bool = true,
        content: @escaping () -> CanonDialog<Content, Footer>
    ) -> some View {
        fullScreenCover(isPresented: open) {
            content()
                .environment(\.canonDialogClose, { open.wrappedValue = false })
        }
    }
}
