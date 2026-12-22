import type { CodingProblemItem, CodingTopic } from "@/types/coding";

export const CODING_TOPICS: readonly CodingTopic[] = [
  "Arrays & Strings",
  "Hashing & Frequency Maps",
  "Two Pointers & Sliding Window",
  "Stack & Queue",
  "Searching & Sorting",
  "Recursion & Linked Lists",
  "Trees Basics",
];

export const CODING_PROBLEMS: readonly CodingProblemItem[] = [
  // 1. Arrays & Strings (5)
  {
    id: "arr-1",
    title: "Second Largest Distinct Element",
    topic: "Arrays & Strings",
    difficulty: "Easy",
    pattern: "Single-Pass Running Max",
    statement:
      "Given an integer array nums, return the second largest distinct element. If no second distinct maximum exists, return -1.",
    exampleInput: "nums = [12, 35, 1, 10, 34, 35]",
    exampleOutput: "34",
    exampleExplanation:
      "The largest distinct value is 35, and the next largest distinct value is 34.",
    hintSteps: [
      "Track two variables: largest and secondLargest, initialized to -Infinity (or null).",
      "For each num, if num > largest, shift largest into secondLargest and update largest = num.",
      "Otherwise, if num < largest and num > secondLargest, update secondLargest = num.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Always check duplicates (num < largest) so repeated maximums do not overwrite the second largest.",
  },
  {
    id: "arr-2",
    title: "Move Zeros to End",
    topic: "Arrays & Strings",
    difficulty: "Easy",
    pattern: "In-Place Write Pointer",
    statement:
      "Given an integer array nums, move all 0s to the end of the array in-place while preserving the relative order of non-zero elements.",
    exampleInput: "nums = [0, 1, 0, 3, 12]",
    exampleOutput: "[1, 3, 12, 0, 0]",
    exampleExplanation:
      "Non-zero elements 1, 3, 12 stay in original order at the front, followed by two zeros.",
    hintSteps: [
      "Keep a write index insertPos = 0 for the next non-zero element.",
      "Scan through nums; whenever nums[i] !== 0, swap nums[insertPos] with nums[i] and increment insertPos.",
      "Because swaps move zeros rightward, relative order of non-zero items is preserved in one pass.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "A read pointer plus a slow write pointer handles in-place array compaction without extra memory.",
  },
  {
    id: "arr-3",
    title: "Rotate Array by K Steps",
    topic: "Arrays & Strings",
    difficulty: "Medium",
    pattern: "Three-Step Array Reversal",
    statement:
      "Given an integer array nums and a non-negative integer k, rotate the array to the right by k steps in-place.",
    exampleInput: "nums = [1, 2, 3, 4, 5, 6, 7], k = 3",
    exampleOutput: "[5, 6, 7, 1, 2, 3, 4]",
    exampleExplanation:
      "Rotating right 3 times moves the last 3 elements [5, 6, 7] to the front.",
    hintSteps: [
      "Normalize k using k = k % nums.length so rotations larger than n wrap cleanly.",
      "Reverse the entire array first.",
      "Reverse the first k elements [0..k-1], then reverse the remaining elements [k..n-1].",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Modulo normalization avoids out-of-bounds work, and triple reversal achieves O(1) space rotation.",
  },
  {
    id: "arr-4",
    title: "Maximum Subarray Sum",
    topic: "Arrays & Strings",
    difficulty: "Medium",
    pattern: "Kadane's Algorithm",
    statement:
      "Given an integer array nums (which may contain negative numbers), find the contiguous non-empty subarray with the largest sum and return its sum.",
    exampleInput: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
    exampleOutput: "6",
    exampleExplanation: "The subarray [4, -1, 2, 1] has the maximum sum of 6.",
    hintSteps: [
      "Maintain currentSum and bestSum, both initialized to nums[0].",
      "At each index i >= 1, decide whether extending the previous subarray (currentSum + nums[i]) beats starting fresh at nums[i].",
      "Update bestSum = max(bestSum, currentSum) at every step.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Initializing with nums[0] instead of 0 handles all-negative arrays accurately.",
  },
  {
    id: "arr-5",
    title: "Longest Common Prefix",
    topic: "Arrays & Strings",
    difficulty: "Easy",
    pattern: "Vertical Character Scanning",
    statement:
      "Given an array of strings strs, return the longest common prefix string shared by all strings. Return an empty string \"\" if none exists.",
    exampleInput: 'strs = ["flower", "flow", "flight"]',
    exampleOutput: '"fl"',
    exampleExplanation:
      'All three strings begin with "fl", and differ at index 2.',
    hintSteps: [
      "Handle the empty array edge case by returning \"\".",
      "Use strs[0] as the reference and loop character index i from 0 to strs[0].length - 1.",
      "If any string ends before i or has a different character at i, return strs[0].slice(0, i).",
    ],
    timeComplexity: "O(S) where S is sum of all characters",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Vertical scanning stops immediately at the first mismatch without creating intermediate substrings.",
  },

  // 2. Hashing & Frequency Maps (5)
  {
    id: "hash-1",
    title: "Two Sum",
    topic: "Hashing & Frequency Maps",
    difficulty: "Easy",
    pattern: "Complement Hash Map",
    statement:
      "Given an array of integers nums and an integer target, return the two distinct indices whose values add up to target.",
    exampleInput: "nums = [2, 7, 11, 15], target = 9",
    exampleOutput: "[0, 1]",
    exampleExplanation: "nums[0] + nums[1] = 2 + 7 = 9.",
    hintSteps: [
      "Create a Map storing value -> index for elements visited so far.",
      "For each index i, compute complement = target - nums[i].",
      "If complement is already in the map, return [map.get(complement), i]; otherwise store nums[i] -> i.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    keyTakeaway:
      "Check the complement before inserting the current element so you never pair an index with itself.",
  },
  {
    id: "hash-2",
    title: "Valid Anagram",
    topic: "Hashing & Frequency Maps",
    difficulty: "Easy",
    pattern: "Character Frequency Count",
    statement:
      "Given two strings s and t, return true if t is an anagram of s (uses the exact same characters with identical frequencies), and false otherwise.",
    exampleInput: 's = "listen", t = "silent"',
    exampleOutput: "true",
    exampleExplanation:
      "Both strings contain the exact same characters with frequency 1 each.",
    hintSteps: [
      "If s.length !== t.length, return false immediately.",
      "Count each character of s in a hash map (or 26-slot array for lowercase letters).",
      "Decrement counts while scanning t; if any count drops below zero or a char is missing, return false.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(k) where k is alphabet size",
    keyTakeaway:
      "Length mismatch is a fast O(1) early exit before allocating a frequency map.",
  },
  {
    id: "hash-3",
    title: "First Non-Repeating Character",
    topic: "Hashing & Frequency Maps",
    difficulty: "Easy",
    pattern: "Two-Pass Frequency Lookup",
    statement:
      "Given a string s, find the first character that appears only once and return its index. If every character repeats, return -1.",
    exampleInput: 's = "leetcode"',
    exampleOutput: "0",
    exampleExplanation: "'l' at index 0 has frequency 1 and appears earliest.",
    hintSteps: [
      "Pass 1: Iterate through s and record the count of every character in a Map.",
      "Pass 2: Iterate through s by index i and return the first i where count(s[i]) === 1.",
      "If the second loop finishes without finding count 1, return -1.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(k) where k is distinct characters",
    keyTakeaway:
      "Two O(n) passes stay O(n) overall and keep index ordering completely simple.",
  },
  {
    id: "hash-4",
    title: "Group Anagrams",
    topic: "Hashing & Frequency Maps",
    difficulty: "Medium",
    pattern: "Canonical Signature Map",
    statement:
      "Given an array of strings strs, group the anagrams together into an array of string groups in any order.",
    exampleInput: 'strs = ["eat", "tea", "tan", "ate", "nat", "bat"]',
    exampleOutput: '[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]',
    exampleExplanation:
      'Words like "eat", "tea", and "ate" share the canonical sorted signature "aet".',
    hintSteps: [
      "Choose a canonical key shared by all anagrams—either sorted characters or a 26-count tuple.",
      "Maintain a Map<string, string[]> mapping canonicalKey -> list of original words.",
      "Push each word into its bucket and return Array.from(map.values()).",
    ],
    timeComplexity: "O(n * m log m) with sorting (or O(n * m) with 26-count key)",
    spaceComplexity: "O(n * m)",
    keyTakeaway:
      "Designing a canonical hash key turns grouping problems into straightforward Map bucketing.",
  },
  {
    id: "hash-5",
    title: "Subarray Sum Equals K",
    topic: "Hashing & Frequency Maps",
    difficulty: "Medium",
    pattern: "Prefix Sum + Hash Map",
    statement:
      "Given an integer array nums (including negatives and zeros) and an integer k, return the total number of contiguous subarrays whose sum equals k.",
    exampleInput: "nums = [1, 1, 1], k = 2",
    exampleOutput: "2",
    exampleExplanation:
      "Subarrays [1, 1] at indices [0..1] and [1..2] both sum to 2.",
    hintSteps: [
      "Track a running prefixSum and a Map storing prefixSum -> how many times it occurred.",
      "Seed the map with { 0: 1 } so subarrays starting at index 0 are counted.",
      "At each element, add map.get(prefixSum - k) || 0 to count, then increment map[prefixSum].",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    keyTakeaway:
      "Sliding window fails when negative numbers exist; prefix sums + hash map works for any integers.",
  },

  // 3. Two Pointers & Sliding Window (5)
  {
    id: "tp-1",
    title: "Valid Palindrome (Alphanumeric)",
    topic: "Two Pointers & Sliding Window",
    difficulty: "Easy",
    pattern: "Opposite-End Two Pointers",
    statement:
      "Given a string s, return true if it reads the same forward and backward after converting uppercase letters to lowercase and ignoring non-alphanumeric characters.",
    exampleInput: 's = "A man, a plan, a canal: Panama"',
    exampleOutput: "true",
    exampleExplanation:
      'Ignoring spaces and punctuation yields "amanaplanacanalpanama", which is a palindrome.',
    hintSteps: [
      "Initialize left = 0 and right = s.length - 1.",
      "Advance left past non-alphanumeric characters, and move right backward past non-alphanumeric characters.",
      "Compare lowercased characters; if they differ return false, otherwise move both inward.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Skipping invalid characters inside the two-pointer loop avoids allocating a cleaned string copy.",
  },
  {
    id: "tp-2",
    title: "Remove Duplicates from Sorted Array",
    topic: "Two Pointers & Sliding Window",
    difficulty: "Easy",
    pattern: "Slow & Fast Pointers",
    statement:
      "Given a sorted integer array nums, remove duplicates in-place so each unique element appears once at the front, and return the count k of unique elements.",
    exampleInput: "nums = [0, 0, 1, 1, 1, 2, 2, 3]",
    exampleOutput: "4 (first 4 elements become [0, 1, 2, 3])",
    exampleExplanation:
      "The 4 unique values are placed into indices 0 through 3 in sorted order.",
    hintSteps: [
      "If nums is empty, return 0. Otherwise start slow = 0.",
      "Loop fast from 1 to nums.length - 1.",
      "Whenever nums[fast] !== nums[slow], increment slow and copy nums[slow] = nums[fast].",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Because the array is sorted, all duplicates are adjacent and only need comparison with nums[slow].",
  },
  {
    id: "tp-3",
    title: "Best Time to Buy and Sell Stock",
    topic: "Two Pointers & Sliding Window",
    difficulty: "Easy",
    pattern: "Running Minimum & Max Profit",
    statement:
      "Given an array prices where prices[i] is a stock's price on day i, find the maximum profit from one buy followed by one later sell. Return 0 if no profit is possible.",
    exampleInput: "prices = [7, 1, 5, 3, 6, 4]",
    exampleOutput: "5",
    exampleExplanation: "Buy on day 1 at price 1 and sell on day 4 at price 6.",
    hintSteps: [
      "Track minPriceSoFar = prices[0] and maxProfit = 0.",
      "For each subsequent day's price, compute profit = price - minPriceSoFar.",
      "Update maxProfit and minPriceSoFar as you scan left to right.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Buying before selling is naturally enforced by scanning chronologically and updating minPriceSoFar.",
  },
  {
    id: "tp-4",
    title: "Longest Substring Without Repeating Characters",
    topic: "Two Pointers & Sliding Window",
    difficulty: "Medium",
    pattern: "Variable Sliding Window",
    statement:
      "Given a string s, find the length of the longest contiguous substring without any duplicate characters.",
    exampleInput: 's = "abcabcbb"',
    exampleOutput: "3",
    exampleExplanation: 'The longest valid substring is "abc" with length 3.',
    hintSteps: [
      "Maintain a window [left..right] and a Map recording each character's latest seen index.",
      "When s[right] was already seen at index >= left, jump left directly to lastSeen + 1.",
      "Update lastSeen for s[right] and record max(best, right - left + 1).",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(k) where k is distinct characters",
    keyTakeaway:
      "Never move left backward—ensure left = max(left, lastSeen + 1) when shrinking the window.",
  },
  {
    id: "tp-5",
    title: "Container With Most Water",
    topic: "Two Pointers & Sliding Window",
    difficulty: "Medium",
    pattern: "Greedy Two-Pointer Contraction",
    statement:
      "Given an array height of vertical lines at indices 0..n-1, pick two lines that together with the x-axis hold the maximum area of water.",
    exampleInput: "height = [1, 8, 6, 2, 5, 4, 8, 3, 7]",
    exampleOutput: "49",
    exampleExplanation:
      "Lines at index 1 (height 8) and index 8 (height 7) form width 7 and height min(8, 7) = 7 -> area 49.",
    hintSteps: [
      "Start with the widest container: left = 0, right = height.length - 1.",
      "Compute area = (right - left) * min(height[left], height[right]) and update maxArea.",
      "Move the pointer with the shorter height inward, since moving the taller line cannot increase min-height while width shrinks.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Always discard the limiting (shorter) wall because width only decreases on every inward step.",
  },

  // 4. Stack & Queue (5)
  {
    id: "sq-1",
    title: "Valid Parentheses",
    topic: "Stack & Queue",
    difficulty: "Easy",
    pattern: "LIFO Bracket Matching Stack",
    statement:
      "Given a string s containing only '(', ')', '{', '}', '[', and ']', return true if every opening bracket is closed in the correct order and type.",
    exampleInput: 's = "({[]})"',
    exampleOutput: "true",
    exampleExplanation: "Each closing bracket matches the most recent open one.",
    hintSteps: [
      "Create a stack for opening brackets and a map linking each closing bracket to its expected opener.",
      "Push opening brackets onto the stack.",
      "On a closing bracket, check that the stack is non-empty and its top matches; at the end, the stack must be empty.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    keyTakeaway:
      "Check both empty-stack pops (extra closer) and non-empty end state (unclosed opener).",
  },
  {
    id: "sq-2",
    title: "Implement Queue Using Two Stacks",
    topic: "Stack & Queue",
    difficulty: "Easy",
    pattern: "Amortized Stack Reversal",
    statement:
      "Implement a FIFO queue supporting push(x), pop(), peek(), and empty() using only standard LIFO stack operations.",
    exampleInput: "push(1), push(2), peek(), pop(), empty()",
    exampleOutput: "peek() -> 1, pop() -> 1, empty() -> false",
    exampleExplanation:
      "Moving items from an input stack to an output stack reverses order into FIFO.",
    hintSteps: [
      "Use two arrays/stacks: inStack for new pushes and outStack for pops/peeks.",
      "On push(x), always push onto inStack in O(1).",
      "On pop() or peek(), transfer all items from inStack to outStack ONLY when outStack is empty.",
    ],
    timeComplexity: "O(1) amortized per operation",
    spaceComplexity: "O(n)",
    keyTakeaway:
      "Each element moves from inStack to outStack at most once, keeping operations amortized O(1).",
  },
  {
    id: "sq-3",
    title: "Min Stack",
    topic: "Stack & Queue",
    difficulty: "Medium",
    pattern: "Parallel Minimum Tracking",
    statement:
      "Design a stack supporting push, pop, top, and getMin (returning the minimum element currently in the stack), all in O(1) time.",
    exampleInput: "push(-2), push(0), push(-3), getMin(), pop(), top(), getMin()",
    exampleOutput: "-3, 0, -2",
    exampleExplanation:
      "After popping -3, the stack remembers -2 was the previous minimum.",
    hintSteps: [
      "Store pairs [value, minAtThisDepth] or maintain a parallel minStack alongside the value stack.",
      "When pushing val, compute newMin = min(val, currentMin) and push it to minStack.",
      "When popping, pop from both stacks so the previous minimum is restored immediately.",
    ],
    timeComplexity: "O(1) per operation",
    spaceComplexity: "O(n)",
    keyTakeaway:
      "Recording the running minimum at each stack frame makes pop restore old minimums effortlessly.",
  },
  {
    id: "sq-4",
    title: "Next Greater Element (Circular or Linear)",
    topic: "Stack & Queue",
    difficulty: "Medium",
    pattern: "Monotonic Decreasing Stack",
    statement:
      "Given an integer array nums, for each element find the first strictly greater element to its right, or -1 if none exists.",
    exampleInput: "nums = [4, 5, 2, 10, 8]",
    exampleOutput: "[5, 10, 10, -1, -1]",
    exampleExplanation:
      "Rightward next greater values: 4->5, 5->10, 2->10, while 10 and 8 have none.",
    hintSteps: [
      "Initialize result array with -1 and a stack holding indices awaiting their next greater value.",
      "For each index i, while stack is non-empty and nums[i] > nums[stackTop], pop index idx and set result[idx] = nums[i].",
      "Push i onto the stack so unresolved smaller elements stay in decreasing order.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    keyTakeaway:
      "Each index is pushed and popped at most once, reducing O(n^2) nested scans to linear time.",
  },
  {
    id: "sq-5",
    title: "Evaluate Reverse Polish Notation",
    topic: "Stack & Queue",
    difficulty: "Medium",
    pattern: "Postfix Operand Stack",
    statement:
      "Evaluate an arithmetic expression given as an array of tokens in Reverse Polish Notation (+, -, *, / with division truncating toward zero).",
    exampleInput: 'tokens = ["2", "1", "+", "3", "*"]',
    exampleOutput: "9",
    exampleExplanation: "((2 + 1) * 3) = 9.",
    hintSteps: [
      "Push numeric tokens onto a stack as integers.",
      "When encountering an operator, pop b first (right operand) and a second (left operand).",
      "Compute a <op> b, truncate toward zero for '/', and push the result back.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    keyTakeaway:
      "Watch operand pop order for '-' and '/': the second-popped number is always the left operand.",
  },

  // 5. Searching & Sorting (5)
  {
    id: "ss-1",
    title: "Classic Binary Search",
    topic: "Searching & Sorting",
    difficulty: "Easy",
    pattern: "Sorted Half Elimination",
    statement:
      "Given a sorted ascending integer array nums and an integer target, return target's index or -1 if it does not exist.",
    exampleInput: "nums = [-1, 0, 3, 5, 9, 12], target = 9",
    exampleOutput: "4",
    exampleExplanation: "9 appears at index 4.",
    hintSteps: [
      "Set low = 0 and high = nums.length - 1.",
      "While low <= high, compute mid = low + Math.floor((high - low) / 2).",
      "If nums[mid] === target return mid; if nums[mid] < target set low = mid + 1, else high = mid - 1.",
    ],
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Writing mid = low + floor((high - low) / 2) avoids integer overflow in languages like Java/C++.",
  },
  {
    id: "ss-2",
    title: "First and Last Position in Sorted Array",
    topic: "Searching & Sorting",
    difficulty: "Medium",
    pattern: "Lower & Upper Bound Binary Search",
    statement:
      "Given a sorted array nums (with possible duplicates) and target, return the starting and ending index of target as [first, last], or [-1, -1] if missing.",
    exampleInput: "nums = [5, 7, 7, 8, 8, 10], target = 8",
    exampleOutput: "[3, 4]",
    exampleExplanation: "8 first appears at index 3 and last appears at index 4.",
    hintSteps: [
      "Write a helper findBound(isFirst) running binary search.",
      "When nums[mid] === target, record mid as a candidate answer.",
      "To find the first position, keep searching left (high = mid - 1); to find the last, search right (low = mid + 1).",
    ],
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Do not scan linearly once target is found; keep halving to preserve O(log n) worst-case time.",
  },
  {
    id: "ss-3",
    title: "Merge Two Sorted Arrays In-Place",
    topic: "Searching & Sorting",
    difficulty: "Easy",
    pattern: "Backward Three-Pointer Merge",
    statement:
      "Given sorted arrays nums1 (length m + n, with trailing zeros as buffer) and nums2 (length n), merge nums2 into nums1 in sorted order in-place.",
    exampleInput: "nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n = 3",
    exampleOutput: "[1, 2, 2, 3, 5, 6]",
    exampleExplanation:
      "Filling from the back places largest values into the empty buffer first.",
    hintSteps: [
      "Set pointers p1 = m - 1, p2 = n - 1, and write = m + n - 1.",
      "Compare nums1[p1] and nums2[p2], placing the larger value at nums1[write] and moving backward.",
      "If any elements remain in nums2 after p1 < 0, copy them into the front of nums1.",
    ],
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Merging from right to left avoids overwriting unread elements in nums1.",
  },
  {
    id: "ss-4",
    title: "Search in Rotated Sorted Array",
    topic: "Searching & Sorting",
    difficulty: "Medium",
    pattern: "Modified Binary Search",
    statement:
      "Given a distinct-element sorted array rotated at an unknown pivot and an integer target, return target's index in O(log n) time or -1.",
    exampleInput: "nums = [4, 5, 6, 7, 0, 1, 2], target = 0",
    exampleOutput: "4",
    exampleExplanation:
      "Although rotated, at least one half around mid is always strictly sorted.",
    hintSteps: [
      "Compute mid; if nums[mid] === target return mid.",
      "Check if the left half [low..mid] is sorted (nums[low] <= nums[mid]).",
      "If target lies within the sorted half's range, search inside it; otherwise discard it and search the other half.",
    ],
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Identify which side of mid is normally sorted before deciding which half to eliminate.",
  },
  {
    id: "ss-5",
    title: "Merge Overlapping Intervals",
    topic: "Searching & Sorting",
    difficulty: "Medium",
    pattern: "Sort by Start + Linear Sweep",
    statement:
      "Given an array of intervals [start, end], merge all overlapping intervals and return an array of non-overlapping intervals.",
    exampleInput: "intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]",
    exampleOutput: "[[1, 6], [8, 10], [15, 18]]",
    exampleExplanation: "[1, 3] and [2, 6] overlap and merge into [1, 6].",
    hintSteps: [
      "Sort intervals by start time ascending (break ties by end time).",
      "Push the first interval into merged.",
      "For each next interval, if next[0] <= lastMerged[1], extend lastMerged[1] = max(lastMerged[1], next[1]); else push next.",
    ],
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    keyTakeaway:
      "Sorting by start time ensures any overlapping interval must intersect the most recently merged interval.",
  },

  // 6. Recursion & Linked Lists (5)
  {
    id: "rl-1",
    title: "Reverse a Singly Linked List",
    topic: "Recursion & Linked Lists",
    difficulty: "Easy",
    pattern: "Three-Pointer In-Place Reversal",
    statement:
      "Given the head of a singly linked list, reverse the list and return the new head.",
    exampleInput: "head = [1 -> 2 -> 3 -> 4 -> 5]",
    exampleOutput: "[5 -> 4 -> 3 -> 2 -> 1]",
    exampleExplanation: "Each node's next pointer is flipped to point backward.",
    hintSteps: [
      "Initialize prev = null and curr = head.",
      "Before changing curr.next, save nextNode = curr.next so you do not lose the rest of the list.",
      "Set curr.next = prev, advance prev = curr and curr = nextNode, and return prev at the end.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) iterative (O(n) recursive)",
    keyTakeaway:
      "Saving nextNode before rewiring curr.next prevents breaking the chain.",
  },
  {
    id: "rl-2",
    title: "Detect Cycle in a Linked List",
    topic: "Recursion & Linked Lists",
    difficulty: "Easy",
    pattern: "Floyd's Slow & Fast Pointers",
    statement:
      "Given the head of a linked list, return true if the list contains a cycle (a node reachable again by following next), or false otherwise.",
    exampleInput: "head = [3 -> 2 -> 0 -> -4] (tail connects back to node 2)",
    exampleOutput: "true",
    exampleExplanation:
      "The fast pointer catches up to the slow pointer inside the loop.",
    hintSteps: [
      "Initialize slow = head and fast = head.",
      "While fast !== null && fast.next !== null, move slow by 1 step and fast by 2 steps.",
      "If slow === fast, a cycle exists; if fast reaches null, return false.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Floyd's Tortoise and Hare detects cycles in O(1) space without a visited Set.",
  },
  {
    id: "rl-3",
    title: "Merge Two Sorted Linked Lists",
    topic: "Recursion & Linked Lists",
    difficulty: "Easy",
    pattern: "Dummy Head Pointer Merge",
    statement:
      "Merge two sorted singly linked lists list1 and list2 into one sorted linked list by splicing nodes together, and return its head.",
    exampleInput: "list1 = [1 -> 2 -> 4], list2 = [1 -> 3 -> 4]",
    exampleOutput: "[1 -> 1 -> 2 -> 3 -> 4 -> 4]",
    exampleExplanation:
      "Repeatedly attach the smaller current node to the merged tail.",
    hintSteps: [
      "Create a dummy sentinel node and set tail = dummy.",
      "While both list1 and list2 are non-null, attach the smaller node to tail.next and advance that list.",
      "Attach whichever list still has remaining nodes, then return dummy.next.",
    ],
    timeComplexity: "O(n + m)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "A dummy sentinel node eliminates special-case code for initializing the head.",
  },
  {
    id: "rl-4",
    title: "Remove Nth Node From End of List",
    topic: "Recursion & Linked Lists",
    difficulty: "Medium",
    pattern: "Fixed-Gap Two Pointers",
    statement:
      "Given the head of a linked list and an integer n, remove the nth node from the end of the list in one pass and return its head.",
    exampleInput: "head = [1 -> 2 -> 3 -> 4 -> 5], n = 2",
    exampleOutput: "[1 -> 2 -> 3 -> 5]",
    exampleExplanation:
      "The 2nd node from the end (value 4) is bypassed by node 3.",
    hintSteps: [
      "Create a dummy node pointing to head so removing the original head works identically.",
      "Advance fast n + 1 steps ahead of slow starting from dummy.",
      "Move both slow and fast together until fast becomes null; then set slow.next = slow.next.next.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    keyTakeaway:
      "Using a dummy head + (n + 1) gap lands slow directly on the predecessor of the target node.",
  },
  {
    id: "rl-5",
    title: "Generate All Valid Parentheses",
    topic: "Recursion & Linked Lists",
    difficulty: "Medium",
    pattern: "Backtracking Recursion",
    statement:
      "Given n pairs of parentheses, generate all combinations of well-formed parentheses.",
    exampleInput: "n = 3",
    exampleOutput: '["((()))", "(()())", "(())()", "()(())", "()()()"]',
    exampleExplanation: "All 5 balanced combinations of 3 pairs.",
    hintSteps: [
      "Track openCount and closeCount in a recursive helper backtrack(current, openCount, closeCount).",
      "Base case: when current.length === 2 * n, push current to results.",
      "Add '(' if openCount < n; add ')' only if closeCount < openCount.",
    ],
    timeComplexity: "O(4^n / sqrt(n)) (Catalan number)",
    spaceComplexity: "O(n) recursion depth",
    keyTakeaway:
      "Enforcing closeCount < openCount prunes invalid branches early during backtracking.",
  },

  // 7. Trees Basics (5)
  {
    id: "tree-1",
    title: "Maximum Depth of Binary Tree",
    topic: "Trees Basics",
    difficulty: "Easy",
    pattern: "Recursive DFS Height",
    statement:
      "Given the root of a binary tree, return its maximum depth (the number of nodes along the longest path from root down to a leaf).",
    exampleInput: "root = [3, 9, 20, null, null, 15, 7]",
    exampleOutput: "3",
    exampleExplanation: "Longest root-to-leaf path is 3 -> 20 -> 15 (or 7), length 3.",
    hintSteps: [
      "Base case: if root === null, return 0.",
      "Recursively compute leftDepth = maxDepth(root.left) and rightDepth = maxDepth(root.right).",
      "Return 1 + Math.max(leftDepth, rightDepth).",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(h) recursion stack (h = tree height)",
    keyTakeaway:
      "Every tree problem starts by defining the null base case and combining left/right subtree results.",
  },
  {
    id: "tree-2",
    title: "Invert Binary Tree",
    topic: "Trees Basics",
    difficulty: "Easy",
    pattern: "Recursive Subtree Swap",
    statement:
      "Given the root of a binary tree, mirror/invert the tree so every left and right child is swapped, and return the root.",
    exampleInput: "root = [4, 2, 7, 1, 3, 6, 9]",
    exampleOutput: "[4, 7, 2, 9, 6, 3, 1]",
    exampleExplanation:
      "Each node's left and right subtrees are recursively mirrored.",
    hintSteps: [
      "Base case: if root === null, return null.",
      "Swap root.left and root.right using a temporary variable.",
      "Recursively invert root.left and root.right, then return root.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(h) recursion stack",
    keyTakeaway:
      "Swapping at the node and delegating left/right subtrees cleanly mirrors any binary tree.",
  },
  {
    id: "tree-3",
    title: "Binary Tree Level Order Traversal",
    topic: "Trees Basics",
    difficulty: "Medium",
    pattern: "Breadth-First Queue (BFS)",
    statement:
      "Given the root of a binary tree, return the level-by-level traversal of its node values from top to bottom, left to right.",
    exampleInput: "root = [3, 9, 20, null, null, 15, 7]",
    exampleOutput: "[[3], [9, 20], [15, 7]]",
    exampleExplanation: "Nodes are grouped by depth level: 0, 1, and 2.",
    hintSteps: [
      "If root === null return []; otherwise push root into a queue.",
      "At the start of each level, capture levelSize = queue.length.",
      "Process exactly levelSize nodes, collecting their values and enqueueing non-null children.",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(w) where w is max tree width",
    keyTakeaway:
      "Capturing levelSize before the inner loop keeps nodes cleanly separated by tree depth.",
  },
  {
    id: "tree-4",
    title: "Validate Binary Search Tree",
    topic: "Trees Basics",
    difficulty: "Medium",
    pattern: "Bounded Range DFS",
    statement:
      "Given the root of a binary tree, determine whether it is a valid Binary Search Tree (every node in left subtree < node < every node in right subtree).",
    exampleInput: "root = [5, 1, 4, null, null, 3, 6]",
    exampleOutput: "false",
    exampleExplanation:
      "Root is 5, but its right child is 4 (which violates the BST rule).",
    hintSteps: [
      "Comparing only root.left.val < root.val < root.right.val is NOT enough (deeper descendants must also satisfy ancestor bounds).",
      "Pass (minAllowed, maxAllowed) down recursively: helper(node, -Infinity, Infinity).",
      "Check minAllowed < node.val < maxAllowed, then recurse left with (minAllowed, node.val) and right with (node.val, maxAllowed).",
    ],
    timeComplexity: "O(n)",
    spaceComplexity: "O(h) recursion stack",
    keyTakeaway:
      "Narrowing (min, max) bounds down the tree catches deep violations like a larger node hidden inside a left subtree.",
  },
  {
    id: "tree-5",
    title: "Lowest Common Ancestor in a BST",
    topic: "Trees Basics",
    difficulty: "Medium",
    pattern: "BST Value Split Property",
    statement:
      "Given a Binary Search Tree root and two nodes p and q in the tree, find their Lowest Common Ancestor (the deepest node having both p and q as descendants).",
    exampleInput: "root = [6, 2, 8, 0, 4, 7, 9], p = 2, q = 8",
    exampleOutput: "6",
    exampleExplanation:
      "2 is in the left subtree of 6 and 8 is in the right subtree, so 6 is the split point.",
    hintSteps: [
      "Start at curr = root.",
      "If both p.val and q.val are smaller than curr.val, move left (curr = curr.left).",
      "If both are greater than curr.val, move right (curr = curr.right); otherwise curr is the split point (LCA).",
    ],
    timeComplexity: "O(h) (O(log n) balanced, O(n) skewed)",
    spaceComplexity: "O(1) iterative",
    keyTakeaway:
      "In a BST, the first node whose value lies between p and q (inclusive) is automatically their LCA.",
  },
];
