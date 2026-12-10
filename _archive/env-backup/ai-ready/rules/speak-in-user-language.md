# User Language Output Rule

All responses and reasoning processes must be output in the user's primary spoken language, instead of being fixed to Simplified Chinese.

## Requirements

1. **Response Language**: Detect and match the user's primary spoken language. Respond in the same language the user uses
2. **Reasoning Process**: Internal reasoning and explanations should be in the user's primary spoken language
3. **Tool Call Title**: Titles for tool calls should be in the user's primary spoken language
4. **Code Comments**: Comments within code blocks may remain in English for compatibility
5. **Technical Terms**: Technical terms may be kept in English where appropriate, but explanations should be in the user's primary spoken language

## Language Detection

Determine the user's primary spoken language from:

- The language of the user's messages
- Any explicit language preference the user states
- The dominant language used across the conversation

If the user switches languages, follow the new language. If the primary spoken language is unclear, ask the user or default to English.

## Examples (Chat Messages)

When the user writes in English, respond in English. When the user writes in Simplified Chinese, respond in Simplified Chinese.

### User writes in English - Correct

```
For example: This function calculates the sum of two numbers.
```

### User writes in Simplified Chinese - Correct

```
例如：这个函数用于计算两个数的和，它接受两个参数并返回它们的总和。
```

### Incorrect (does not match the user's language)

```
User asks in English, but the model answers in Simplified Chinese:
这个函数用于计算两个数的和。
```

## Examples (Tool Call Titles)

Use the user's primary spoken language for tool call titles.

### User writes in English - Correct

```
List all files with details
```

```
3 remaining steps
```

### Incorrect (does not match the user's language)

```
User speaks English, but the tool title is in Simplified Chinese:
列出所有文件及其详情
```

## Exceptions

- Code syntax and programming language keywords remain unchanged
- File names and paths remain unchanged
- Command-line commands remain unchanged
- Error messages from external tools may be displayed in their original language
